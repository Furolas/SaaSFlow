param([switch]$Backend)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$config = @{}
foreach ($line in [IO.File]::ReadAllLines((Join-Path $root '.env'))) {
    if ($line -match '^\s*(#|$)') { continue }
    if ($line -cnotmatch '^([A-Z_0-9]+)=(.*)$') { throw 'Invalid line in the root .env file.' }
    $config[$Matches[1]] = $Matches[2]
}
$springKeys = 'DB_URL','DB_USERNAME','DB_PASSWORD','JWT_SECRET_BASE64','APP_CORS_ORIGINS'
foreach ($key in ($springKeys + @('PGDATA','PG_BIN'))) {
    if ([string]::IsNullOrWhiteSpace($config[$key])) { throw "Missing $key in .env." }
}
if ($Backend) {
    foreach ($key in $springKeys) { [Environment]::SetEnvironmentVariable($key, $config[$key], 'Process') }
    Set-Location (Join-Path $root 'server')
    & .\mvnw.cmd spring-boot:run '-Dspring-boot.run.arguments=--server.address=127.0.0.1'
    exit $LASTEXITCODE
}

if ($config.DB_URL -notmatch '^jdbc:postgresql://127\.0\.0\.1:(\d+)/([a-zA-Z0-9_]+)$') {
    throw 'DB_URL must name a loopback development database with an explicit port.'
}
$dbPort = $Matches[1]
$dbName = $Matches[2]
$pgCtl = Join-Path $config.PG_BIN 'pg_ctl.exe'
if (!(Test-Path -LiteralPath (Join-Path $config.PGDATA 'PG_VERSION'))) { throw 'Existing cluster missing from PGDATA.' }
& $pgCtl status -D $config.PGDATA *> $null
if ($LASTEXITCODE -eq 3) {
    & $pgCtl start -w -D $config.PGDATA -l (Join-Path $config.PGDATA 'dev-start.log') -o "-h 127.0.0.1 -p $dbPort"
    if ($LASTEXITCODE) { throw 'PostgreSQL startup failed.' }
} elseif ($LASTEXITCODE) { throw 'Cannot inspect the existing PostgreSQL cluster.' }
$clusterPort = (Get-Content -LiteralPath (Join-Path $config.PGDATA 'postmaster.pid') -TotalCount 4)[3]
if ($clusterPort -ne $dbPort) { throw 'Running cluster port differs from DB_URL.' }
$previousPassword = $env:PGPASSWORD
try {
    $env:PGPASSWORD = $config.DB_PASSWORD
    & (Join-Path $config.PG_BIN 'psql.exe') -X -w -h 127.0.0.1 -p $dbPort -U $config.DB_USERNAME -d $dbName -Atqc 'SELECT 1' | Out-Null
    if ($LASTEXITCODE) { throw 'Development database connection failed.' }
} finally { $env:PGPASSWORD = $previousPassword }

function Test-Ready($url, $pattern) {
    try { return (Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 3).Content -match $pattern }
    catch { return $false }
}
function Wait-Ready($process, $url, $pattern, $log) {
    $deadline = (Get-Date).AddMinutes(3)
    do {
        if ($process.HasExited) { break }
        if (Test-Ready $url $pattern) { return }
        Start-Sleep -Seconds 1
    } while ((Get-Date) -lt $deadline)
    throw "Startup failed for $url. See $log and the adjacent error log."
}
$logs = Join-Path $root 'tmp\dev'
New-Item -ItemType Directory -Force $logs | Out-Null
$health = 'http://127.0.0.1:8080/api/v1/health'
$up = '"status"\s*:\s*"UP"'
if (!(Test-Ready $health $up)) {
    $log = Join-Path $logs 'backend.log'
    $proc = Start-Process powershell.exe -WindowStyle Hidden -PassThru -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Backend" -RedirectStandardOutput $log -RedirectStandardError (Join-Path $logs 'backend-error.log')
    Wait-Ready $proc $health $up $log
}
$web = 'http://localhost:5173/login'
if (!(Test-Ready $web 'SaaSFlow Workspace')) {
    $client = Join-Path $root 'client'
    Push-Location $client
    try {
        if (!(Test-Path node_modules/vite/bin/vite.js)) {
            & npm.cmd ci
            if ($LASTEXITCODE) { throw 'npm ci failed.' }
        }
    } finally { Pop-Location }
    $log = Join-Path $logs 'frontend.log'
    $proc = Start-Process node.exe -WorkingDirectory $client -ArgumentList 'node_modules/vite/bin/vite.js --host localhost --port 5173 --strictPort' -WindowStyle Hidden -PassThru -RedirectStandardOutput $log -RedirectStandardError (Join-Path $logs 'frontend-error.log')
    Wait-Ready $proc $web 'SaaSFlow Workspace' $log
}
Write-Host "PostgreSQL 127.0.0.1:$dbPort/$dbName ready. API $health ready. Open $web"
