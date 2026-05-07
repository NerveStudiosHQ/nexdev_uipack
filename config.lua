--[[
    nex_uipack — UI THEME CONFIG
    -----------------------------------------------------------------
    Edit this file to retint every panel, button, progress bar, menu,
    notification, and skill check in nex_uipack. Restart the resource
    (or run /restart nex_uipack) to apply changes.

    Colors accept any 3- or 6-digit hex string ("#abc" or "#aabbcc").
    Opacities accept a number from 0.0 (fully transparent) to 1.0
    (fully opaque). Anything you leave nil will fall back to the
    built-in default.

    Hot-reload from another resource:
        exports.nex_uipack:setTheme({ accentMid = '#ff00aa' })
    will live-merge those keys without a restart.
]]

Config = Config or {}

Config.Theme = {
    --==========================================================--
    --  SURFACE  ·  the dark "glass body" of every panel
    --==========================================================--
    -- Top-left of the diagonal gradient (lighter shade).
    surfaceTop      = '#241038',
    -- Bottom-right of the diagonal gradient (darker shade).
    surfaceBottom   = '#0a0312',
    -- How opaque the panel body is (0 = invisible, 1 = solid).
    surfaceOpacity  = 0.86,

    --==========================================================--
    --  EDGES  ·  border, top-edge highlight, drop shadow
    --==========================================================--
    -- Color of the panel's hairline border + top-edge inset.
    -- White is recommended for the "polished glass" rim look.
    borderColor       = '#ffffff',
    -- Strength of the 1px outer border.
    borderOpacity     = 0.10,
    -- Strength of the 1px white top-edge inset highlight.
    highlightOpacity  = 0.16,
    -- Strength of the soft drop shadow under each panel.
    shadowOpacity     = 0.6,

    --==========================================================--
    --  ACCENT  ·  primary buttons, progress bars, focused rows,
    --             slider thumbs, checkboxes, skill-check zone, etc.
    --==========================================================--
    -- Three stops of the accent gradient (start → mid → end).
    -- Keep them in the same family for a clean read; vary hue for
    -- a more iridescent look.
    accentStart  = '#f0b3ff',
    accentMid    = '#b94dff',
    accentEnd    = '#7a2cff',
    -- Outer-glow strength for accent elements (checkbox tick,
    -- radial center, primary button shadow). 0 disables the glow.
    accentGlow   = 0.65,

    --==========================================================--
    --  NOTIFICATIONS  ·  semantic icon colors
    --==========================================================--
    notifyInfo    = '#b94dff',
    notifySuccess = '#7af0a8',
    notifyWarning = '#ffd66b',
    notifyError   = '#ff5577',

    --==========================================================--
    --  GEOMETRY
    --==========================================================--
    -- Corner radius of large panels (dialogs, menus, progress
    -- bars). Smaller values feel sharper; larger values feel softer.
    panelRadius   = 18,
}

--[[ ----------------------------------------------------------------
    PRESETS — copy/paste into Config.Theme above to swap looks.

    ► Aurora (default) — soft blue-violet
        surfaceTop = '#262c3e', surfaceBottom = '#0f121c',
        accentStart = '#c9d2ff', accentMid = '#8da4ff', accentEnd = '#b69bff'

    ► Sunset — coral/peach
        surfaceTop = '#3a2a26', surfaceBottom = '#1a0e0c',
        accentStart = '#ffd0b8', accentMid = '#ff8a6a', accentEnd = '#ff6699'

    ► Emerald — forest mint
        surfaceTop = '#1f3030', surfaceBottom = '#0a1614',
        accentStart = '#c8ffe8', accentMid = '#5fdba5', accentEnd = '#5fbacc'

    ► Crimson — deep red on charcoal
        surfaceTop = '#2c1f24', surfaceBottom = '#150a0d',
        accentStart = '#ffc0c8', accentMid = '#ff5d6f', accentEnd = '#c8407a'

    ► Mono — pure white-on-black, no tint
        surfaceTop = '#1c1c1f', surfaceBottom = '#09090b',
        accentStart = '#ffffff', accentMid = '#d4d4d8', accentEnd = '#a1a1aa'

    ► Neon — high-contrast cyan/magenta
        surfaceTop = '#1a1a2e', surfaceBottom = '#06060c',
        accentStart = '#7afff0', accentMid = '#3b9eff', accentEnd = '#d04cff'
   ---------------------------------------------------------------- ]]
