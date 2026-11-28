$ErrorActionPreference = 'Stop'
$output = Join-Path $PSScriptRoot 'out'
$bundle = Join-Path $output 'OujouKessen-Windows'
$runtime = Join-Path $PSScriptRoot 'node_modules/electron/dist'
$desktopApp = Join-Path $bundle 'resources/app'
$game = Join-Path $desktopApp 'game'
$source = Join-Path (Split-Path $PSScriptRoot -Parent) 'dist'

if (!(Test-Path -LiteralPath (Join-Path $runtime 'electron.exe'))) {
    throw 'Run npm ci in the windows directory first.'
}

New-Item -ItemType Directory -Force -Path $bundle, $game | Out-Null
Copy-Item -Path (Join-Path $runtime '*') -Destination $bundle -Recurse -Force
Move-Item -LiteralPath (Join-Path $bundle 'electron.exe') -Destination (Join-Path $bundle 'OujouKessen.exe') -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'main.cjs') -Destination $desktopApp -Force
'{"name":"oujou-kessen","productName":"OujouKessen","version":"0.1.0","main":"main.cjs"}' |
    Set-Content -LiteralPath (Join-Path $desktopApp 'package.json') -Encoding utf8NoBOM
Copy-Item -Path (Join-Path $source '*') -Destination $game -Recurse -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'gamepad.js'), (Join-Path $PSScriptRoot 'gamepad.css') -Destination $game -Force
$entry = Join-Path $game 'index.html'
$html = Get-Content -LiteralPath $entry -Raw -Encoding utf8
$html = $html.Replace('</head>', '<link rel="stylesheet" href="gamepad.css"></head>')
$html = $html.Replace('</body>', '<script src="gamepad.js"></script></body>')
Set-Content -LiteralPath $entry -Value $html -NoNewline -Encoding utf8NoBOM

Compress-Archive -LiteralPath $bundle -DestinationPath (Join-Path $output 'OujouKessen-Windows.zip') -Force
