param([string]$EditorPath, [switch]$Comparison)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$VersionLine = Get-Content -LiteralPath (Join-Path $ProjectRoot 'ProjectSettings/ProjectVersion.txt') | Select-Object -First 1
$Version = ($VersionLine -split ':', 2)[1].Trim()
if (-not $EditorPath) {
    $EditorPath = Join-Path $env:ProgramFiles "Unity/Hub/Editor/$Version/Editor/Unity.exe"
}
if (-not (Test-Path -LiteralPath $EditorPath -PathType Leaf)) {
    throw "Unity Editor $Version was not found. Supply its Unity.exe path with -EditorPath."
}
$Logs = Join-Path $ProjectRoot 'Logs'
New-Item -ItemType Directory -Path $Logs -Force | Out-Null
$BuildLog = Join-Path $Logs 'windows-build.log'
$Method = if ($Comparison) { 'Windows' } else { 'GameWindows' }
$Output = if ($Comparison) { 'Build/Windows/OujouKessenComparison.exe' } else { 'Build/UnityEdition/OujouKessen.exe' }
$Arguments = @('-batchmode', '-nographics', '-quit', '-projectPath', ('"' + $ProjectRoot + '"'),
    '-logFile', ('"' + $BuildLog + '"'), '-executeMethod', "Oujou.Comparison.BuildCommands.$Method")
$Editor = Start-Process -FilePath $EditorPath -ArgumentList $Arguments -WindowStyle Hidden -PassThru -Wait
if ($Editor.ExitCode -ne 0) {
    Get-Content -LiteralPath $BuildLog -Tail 24
    throw "Unity build failed with exit code $($Editor.ExitCode). Log: $BuildLog"
}
$Executable = Join-Path $ProjectRoot $Output
if (-not (Test-Path -LiteralPath $Executable -PathType Leaf)) { throw "Unity did not produce $Executable." }
Write-Output $Executable
