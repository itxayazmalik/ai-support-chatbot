$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "Created backend\.env from example — add your free Gemini key there."
}

Write-Host "`nStarting backend on http://localhost:8000 ..."
$backend = Start-Process -FilePath "python" -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload" -WorkingDirectory (Join-Path $PSScriptRoot "backend") -PassThru -WindowStyle Minimized

Write-Host "Starting frontend on http://localhost:5173 ..."
$frontend = Start-Process -FilePath "npm.cmd" -ArgumentList "run", "dev" -WorkingDirectory (Join-Path $PSScriptRoot "frontend") -PassThru -WindowStyle Minimized

Write-Host @"

  Chat app :  http://localhost:5173
  Admin    :  http://localhost:5173/#/admin   (default password: admin123)

Press Ctrl+C to stop both servers.
"@

try {
    Wait-Process -Id $backend.Id, $frontend.Id
}
finally {
    Stop-Process -Id $backend.Id, $frontend.Id -Force -ErrorAction SilentlyContinue
}