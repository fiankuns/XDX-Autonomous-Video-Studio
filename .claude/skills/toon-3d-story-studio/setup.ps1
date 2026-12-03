# Windows bootstrap: installs Python 3.12 via winget if missing, then runs setup.py (engines).
# Run in PowerShell:  powershell -ExecutionPolicy Bypass -File setup.ps1   [extra setup.py flags]
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot
function Find-Python {
  foreach ($c in @('py', 'python', 'python3')) {
    $cmd = Get-Command $c -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -notlike '*WindowsApps*') {
      $args0 = if ($c -eq 'py') { @('-3') } else { @() }
      & $c @args0 -c "import sys; sys.exit(0 if sys.version_info >= (3,9) else 1)" 2>$null
      if ($LASTEXITCODE -eq 0) { return ,@($c) + $args0 }
    }
  }
  return $null
}
$py = Find-Python
if (-not $py) {
  Write-Host '== Python 3.9+ not found -> installing Python 3.12 with winget'
  winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $py = Find-Python
  if (-not $py) { throw 'Python install failed. Install it from https://www.python.org/downloads/ and re-run.' }
}
$exe = $py[0]; $pre = @(); if ($py.Count -gt 1) { $pre = $py[1..($py.Count - 1)] }
& $exe @pre setup.py @args
exit $LASTEXITCODE
