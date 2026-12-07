$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:QUESTQUEST_LOCAL_MODEL = 'exaone3.5:2.4b'
$env:QUESTQUEST_PORT = '8770'
$demoDir = Join-Path $env:LOCALAPPDATA 'QuestQuest'
New-Item -Path $demoDir -ItemType Directory -Force | Out-Null
$env:QUESTQUEST_DB = Join-Path $demoDir 'presentation.sqlite'
node build.mjs
if ($LASTEXITCODE) { exit $LASTEXITCODE }
node dev.mjs
