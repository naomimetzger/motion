# Windows version of setup.sh. Changes nothing unless you add --install.
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$base = if ($env:ANIMATE_SCREENSHOT_HOME) { $env:ANIMATE_SCREENSHOT_HOME } else { Join-Path $env:USERPROFILE '.animate-screenshot' }
$dist = if ($env:ANIMATE_SCREENSHOT_NODE_SITE) { $env:ANIMATE_SCREENSHOT_NODE_SITE } else { 'https://nodejs.org/dist/latest-v24.x' }
$own = Join-Path $base 'node\node.exe'
function NewEnough($n) { if (-not $n -or -not (Test-Path $n)) { return $false }; try { return [int](& $n -p 'process.versions.node.split(String.fromCharCode(46))[0]') -ge 22 } catch { return $false } }
function FindNode {
  if (NewEnough $own) { return $own }
  if ($env:ANIMATE_SCREENSHOT_ONLY_OWN_NODE) { return $null }
  $c = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  foreach ($n in @($c.Source, "$env:ProgramFiles\nodejs\node.exe", "$env:LOCALAPPDATA\Programs\nodejs\node.exe")) { if (NewEnough $n) { return $n } }
  return $null
}
function FindChrome {
  foreach ($r in @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)) { if ($r) { foreach ($p in @('Google\Chrome\Application\chrome.exe', 'Microsoft\Edge\Application\msedge.exe')) { $f = Join-Path $r $p; if (Test-Path $f) { return $f } } } }
  return $null
}
function InstallNode {
  $k = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'win-arm64' } else { 'win-x64' }
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ('animate-screenshot-' + [Guid]::NewGuid().ToString('N')); New-Item -ItemType Directory $tmp | Out-Null
  try {
    $sums = Join-Path $tmp 'sums.txt'; Invoke-WebRequest -UseBasicParsing "$dist/SHASUMS256.txt" -OutFile $sums
    $line = Get-Content $sums | Where-Object { $_ -match "  node-v[\d.]+-$k\.zip$" } | Select-Object -First 1; $want, $name = $line -split '\s+'
    Write-Output 'Downloading Node from nodejs.org (about 40 MB)'
    $zip = Join-Path $tmp 'node.zip'; Invoke-WebRequest -UseBasicParsing "$dist/$name" -OutFile $zip
    if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $want) { throw 'the download does not match what nodejs.org published, so it was thrown away' }
    Expand-Archive $zip $tmp -Force; New-Item -ItemType Directory $base -Force | Out-Null
    $to = Join-Path $base 'node'; if (Test-Path $to) { Move-Item $to (Join-Path $tmp 'old') }; Move-Item (Join-Path $tmp ($name -replace '\.zip$', '')) $to
    Write-Output "Node is in $to. To remove it, delete that folder."
  } finally { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
$node = FindNode
if (-not $node -and $args -contains '--install') { try { InstallNode } catch { Write-Output "PROBLEM: $($_.Exception.Message)"; exit 1 }; $node = FindNode }
$chrome = FindChrome; $bad = 0
if ($node) { Write-Output "NODE: $node" } else { $bad = 1; Write-Output "NODE: MISSING. Node is a small free program that runs this skill. Ask the person, then run: powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" --install" }
if ($chrome) { Write-Output "CHROME: $chrome" } else { $bad = 1; Write-Output 'CHROME: MISSING. The skill films inside Google Chrome. It is free: https://www.google.com/chrome' }
if (-not $bad) { Write-Output 'READY' }
exit $bad
