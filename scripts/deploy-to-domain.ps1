# Deploy intro-profile to https://myresume.tudlabs.com (local app + Cloudflare tunnel)
$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $ProjectRoot

$env:Path = "C:\Program Files\nodejs;" + $env:Path

Write-Host ">> Stopping Node on port 80..."
$listen = netstat -ano | findstr "LISTENING" | findstr "0.0.0.0:80 "
if ($listen) {
  $portPid = [int](($listen -split '\s+')[-1])
  if ($portPid -gt 0) {
    $proc = Get-Process -Id $portPid -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -eq "node") {
      Stop-Process -Id $portPid -Force
    }
  }
}

Write-Host ">> Production build..."
npm run build

Write-Host ">> Starting next start on :80..."
$nodeExe = "C:\Program Files\nodejs\node.exe"
$nextCli = Join-Path $ProjectRoot "node_modules\next\dist\bin\next"
if (-not (Test-Path $nextCli)) { throw "Next.js CLI not found. Run npm install first." }
Start-Process -FilePath $nodeExe -ArgumentList "`"$nextCli`"","start","-H","0.0.0.0","-p","80" -WorkingDirectory $ProjectRoot -WindowStyle Hidden
Start-Sleep -Seconds 5

$homeCode = (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:80/)
$photoCode = (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:80/api/photo)
Write-Host "Local checks: /=$homeCode  /api/photo=$photoCode"

Write-Host ">> Restarting Cloudflare tunnel (single instance)..."
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 1
$cf = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
if (-not (Test-Path $cf)) { throw "cloudflared not found at $cf" }
Start-Process -FilePath $cf -ArgumentList "tunnel","run","myphone" -WindowStyle Hidden
Start-Sleep -Seconds 4

$liveCode = (curl.exe -s -o NUL -w "%{http_code}" https://myresume.tudlabs.com/)
$livePhoto = (curl.exe -s -o NUL -w "%{http_code}" https://myresume.tudlabs.com/api/photo)
Write-Host "Live checks: https://myresume.tudlabs.com/=$liveCode  /api/photo=$livePhoto"
Write-Host "Done. Open https://myresume.tudlabs.com"