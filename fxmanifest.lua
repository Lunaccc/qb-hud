fx_version 'cerulean'
game 'gta5'
lua54 'yes'
author 'Luna Community'
description 'HUD sistemi — Luna Community'
version '1.1.0'

shared_scripts {
    '@qb-core/shared/locale.lua',
    'locales/en.lua',
    'locales/*.lua',
    'config.lua'
}

client_script 'client.lua'
server_script 'server.lua'

ui_page 'html/index.html'

files {
    'html/*',
    'html/index.html',
    'html/style.css',
    'html/app.js',
}
