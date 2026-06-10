--[[
    nex_uipack — redesigned UI pack for ox_lib.

    Owns the NUI iframe. ox_lib's optional bridge file
    (ox_lib/resource/bridge/client.lua) detects this resource at runtime via
    GetResourceState and reroutes its NUI natives through these exports. If
    nex_uipack is missing or stopped, ox_lib transparently falls back to its
    own bundled UI — nothing in ox_lib needs to be edited.

    Surface:
      exports.nex_uipack:sendMessage(data)           -- SendNUIMessage
      exports.nex_uipack:sendRawMessage(raw)         -- SendNuiMessage (pre-encoded)
      exports.nex_uipack:setFocus(focus, cursor)     -- SetNuiFocus
      exports.nex_uipack:setFocusKeepInput(keep)     -- SetNuiFocusKeepInput
      exports.nex_uipack:isFocusKeepingInput()       -- IsNuiFocusKeepingInput
      exports.nex_uipack:registerCallback(name, fn)  -- bind a NUI callback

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
            print(('[nex_uipack] %s handler errored: %s'):format(name, tostring(err)))
            cb(1)
        end
    end)
end)
