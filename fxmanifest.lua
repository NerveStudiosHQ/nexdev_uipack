fx_version 'cerulean'
use_experimental_fxv2_oal 'yes'
lua54 'yes'
game 'gta5'

name 'nexdev_uipack'
author 'NEX.dev (donk)'
version '1.0.0'
description 'Custom UI pack'

dependency 'ox_lib'

ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/**/*',
    'locales/*.json',
}

client_scripts {
    'lua/config.lua',
    'lua/client.lua',
}
server_script 'lua/server/version_check.lua'

escrow_ignore {
    'lua/config.lua',
}