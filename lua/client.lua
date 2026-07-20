--[[
    nexdev_uipack — redesigned UI pack for ox_lib.

    Owns the NUI iframe. ox_lib's optional bridge file
    (ox_lib/resource/bridge/client.lua) detects this resource at runtime via
    GetResourceState and reroutes its NUI natives through these exports. If
    nexdev_uipack is missing or stopped, ox_lib transparently falls back to its
    own bundled UI — nothing in ox_lib needs to be edited.

    Surface:
      exports.nexdev_uipack:sendMessage(data)           -- SendNUIMessage
      exports.nexdev_uipack:sendRawMessage(raw)         -- SendNuiMessage (pre-encoded)
      exports.nexdev_uipack:setFocus(focus, cursor)     -- SetNuiFocus
      exports.nexdev_uipack:setFocusKeepInput(keep)     -- SetNuiFocusKeepInput
      exports.nexdev_uipack:isFocusKeepingInput()       -- IsNuiFocusKeepingInput
      exports.nexdev_uipack:registerCallback(name, fn)  -- bind a NUI callback

    Cfx's exports proxy auto-strips the self argument on cross-resource calls,
    so these functions do NOT include a leading `_` — they receive the real
    args directly. (Passing `exports.X` as the first arg in dot-syntax is
    detected and stripped by the proxy before dispatch.)
]]

exports('sendMessage', function(data)
    SendNUIMessage(data)
end)

-- ox_lib's context.lua pre-encodes its payload with json.encode(..., {sort_keys=true})
-- and hands the raw string to SendNuiMessage. Calling the string-form native through
-- an exported function trips CEF (`nui-resources.dll` crash). Decode back to a table
-- and go through SendNUIMessage which CfxLua re-encodes locally and reliably.
exports('sendRawMessage', function(raw)
    local ok, data = pcall(json.decode, raw)
    if ok and type(data) == 'table' then
        SendNUIMessage(data)
    else
        SendNuiMessage(raw)
    end
end)

exports('setFocus', function(focus, cursor)
    SetNuiFocus(focus, cursor)
end)

exports('setFocusKeepInput', function(keep)
    SetNuiFocusKeepInput(keep)
end)

exports('isFocusKeepingInput', function()
    return IsNuiFocusKeepingInput()
end)

-- Serve config.lua (positions + accent color) to the UI. Registered directly
-- rather than through the registerCallback export so it can never collide
-- with the callback names ox_lib binds via the bridge.
RegisterNUICallback('getUipackConfig', function(_, cb)
    cb({
        accentColor = Config.accentColor,
        positions = Config.positions,
    })
end)

-- ---------------------------------------------------------------------------
-- Locale
--
-- Text the UI renders on its own (dialog buttons, the radial "More..." entry)
-- is translated from locales/<code>.json, selected by Config.locale. en.json
-- and es.json ship with the pack; buyers can drop in their own <code>.json and
-- point Config.locale at it. These files are plain JSON and never escrowed.
-- ---------------------------------------------------------------------------

-- English baseline. Doubles as the fallback locale and is merged under every
-- loaded locale, so a key a translation forgets to set never renders blank.
-- Keep these keys in sync with locales/en.json (the "ui" block).
local DEFAULT_LOCALE = {
    language = 'English',
    ui = {
        cancel                = 'Cancel',
        confirm               = 'Confirm',
        close                 = 'Close',
        more                  = 'More...',
        select                = 'Select...',
        search                = 'Search...',
        clear                 = 'Clear',
        dateTo                = 'to',
        inProgress            = 'In progress',
        pressToCancel         = 'Press to cancel',
        timeRemaining         = '{time} remaining',
        processing            = 'Processing',
        skillCheck            = 'Skill Check',
        skillCheckInstruction = 'Press {key} when the indicator reaches the highlighted zone',
        difficulty            = 'Difficulty',
        difficultyEasy        = 'Easy',
        difficultyMedium      = 'Medium',
        difficultyHard        = 'Hard',
        difficultyCustom      = 'Custom',
        keys                  = 'Keys',
        notifyError           = 'Error',
        notifySuccess         = 'Success',
        notifyWarning         = 'Warning',
        notifyInfo            = 'Notification',
    },
}

local function readLocaleFile(code)
    if type(code) ~= 'string' or code == '' then return nil end

    local raw = LoadResourceFile(GetCurrentResourceName(), ('locales/%s.json'):format(code))
    if not raw then return nil end

    local ok, data = pcall(json.decode, raw)
    if not ok or type(data) ~= 'table' then
        print(('[nexdev_uipack] locales/%s.json is not valid JSON; ignoring.'):format(code))
        return nil
    end

    return data
end

-- Resolve Config.locale into a complete locale table, falling back to English
-- for an unknown/broken file and for any individual missing key.
local function buildLocale()
    local requested = Config.locale or 'en'
    local data = readLocaleFile(requested)

    if not data and requested ~= 'en' then
        print(('[nexdev_uipack] locale "%s" not found; using English.'):format(requested))
        data = readLocaleFile('en')
    end

    data = data or {}
    local ui = type(data.ui) == 'table' and data.ui or {}

    -- Fill every key from the loaded file, falling back to English for any the
    -- translation leaves out (or leaves blank), so the UI never renders empty.
    local resolved = {}
    for key, fallback in pairs(DEFAULT_LOCALE.ui) do
        local value = ui[key]
        resolved[key] = (type(value) == 'string' and value ~= '') and value or fallback
    end

    return {
        language = data.language or DEFAULT_LOCALE.language,
        ui = resolved,
    }
end

-- The UI fires this once on mount (App.tsx -> fetchNui('init')). Push the
-- active locale on our OWN action name.
--
-- We deliberately do NOT reuse the plain 'setLocale' action: ox_lib's own
-- client sends `setLocale` too, and because this resource owns the NUI iframe
-- ox_lib's message is rerouted here through the bridge. That payload carries
-- ox_lib's locale (only a handful of keys, in ox_lib's configured language) and
-- would clobber the locale we serve from locales/<code>.json — leaving the UI
-- stuck on ox_lib's language and missing keys. Listening on 'setUipackLocale'
-- instead means ox_lib's setLocale is ignored and Config.locale is authoritative.
RegisterNUICallback('init', function(_, cb)
    SendNUIMessage({ action = 'setUipackLocale', data = buildLocale() })
    cb('ok')
end)

-- Dynamic NUI callback dispatch. Handlers arrive as cross-resource function
-- references; we bind the underlying NUI callback the first time a given
-- name is registered, then route every invocation through the current handler.
local handlers = {}
local bound = {}

exports('registerCallback', function(name, handler)
    handlers[name] = handler

    if bound[name] then return end
    bound[name] = true

    RegisterNUICallback(name, function(data, cb)
        local h = handlers[name]
        if not h then return cb(1) end

        local ok, err = pcall(h, data, cb)
        if not ok then
            print(('[nexdev_uipack] %s handler errored: %s'):format(name, tostring(err)))
            cb(1)
        end
    end)
end)
