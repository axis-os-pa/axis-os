param(
  [int]$TcpTimeoutMs = 3000
)

$ErrorActionPreference = "Stop"

function Assert-ContainerRunning {
  param([string]$Name)

  $state = docker inspect -f "{{.State.Status}}" $Name 2>$null
  if ($LASTEXITCODE -ne 0 -or $state -ne "running") {
    throw "Container '$Name' is not running."
  }

  Write-Host "[ok] $Name is running"
}

Assert-ContainerRunning "supabase_db_axis-os"
Assert-ContainerRunning "axis-n8n"
Assert-ContainerRunning "axis-discord-bot"
Assert-ContainerRunning "axis-redis"

docker exec axis-redis redis-cli ping
if ($LASTEXITCODE -ne 0) {
  throw "Redis is not responding to PING."
}

docker exec axis-n8n node -e "const net=require('net');const timeout=Number(process.argv[1]);const s=net.createConnection(5432,'supabase_db_axis-os');s.setTimeout(timeout);s.on('connect',()=>{console.log('[ok] axis-n8n can reach supabase_db_axis-os:5432');s.end();});s.on('error',e=>{console.error(e.message);process.exit(1)});s.on('timeout',()=>{console.error('timeout');process.exit(1)});" $TcpTimeoutMs
if ($LASTEXITCODE -ne 0) {
  throw "n8n cannot reach Supabase local."
}

docker exec axis-discord-bot node -e "const net=require('net');const timeout=Number(process.argv[1]);const s=net.createConnection(6379,'redis');s.setTimeout(timeout);s.on('connect',()=>{console.log('[ok] axis-discord-bot can reach redis:6379');s.end();});s.on('error',e=>{console.error(e.message);process.exit(1)});s.on('timeout',()=>{console.error('timeout');process.exit(1)});" $TcpTimeoutMs
if ($LASTEXITCODE -ne 0) {
  throw "Discord bot cannot reach Redis."
}

$catalog = Invoke-RestMethod `
  -Method Post `
  -Uri "http://127.0.0.1:5678/webhook/discord/catalog" `
  -ContentType "application/json" `
  -Body '{"source":"discord","command":"catalog"}'

if (-not $catalog.ok -or -not $catalog.items -or $catalog.items.Count -lt 1) {
  throw "Catalog webhook did not return active catalog items."
}

Write-Host "[ok] n8n catalog webhook returned $($catalog.items.Count) items"

docker exec supabase_db_axis-os psql -U postgres -d postgres -c "select quotation_number, source, created_at from public.quotations order by created_at desc limit 5;"
if ($LASTEXITCODE -ne 0) {
  throw "Could not query Supabase local quotations."
}

Write-Host "[ok] AXIS local SOT smoke test passed"
