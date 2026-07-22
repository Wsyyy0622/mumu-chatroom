# ============================================================
# mumu聊天室 - Azure 一键部署脚本
# 前提条件：
#   1. 安装 Azure CLI: https://aka.ms/installazurecliwindows
#   2. 登录: az login
#   3. 有一个有效的 Azure 订阅
# ============================================================

param(
    [string]$ResourceGroup = "mumu-chatroom-rg",
    [string]$AppName = "mumu-chatroom",
    [string]$Location = "eastasia",
    [string]$Sku = "F1"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  mumu聊天室 - Azure 部署脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. 检查 Azure CLI
$azPath = Get-Command az -ErrorAction SilentlyContinue
if (-not $azPath) {
    Write-Host "❌ 未找到 Azure CLI，请先安装: https://aka.ms/installazurecliwindows" -ForegroundColor Red
    exit 1
}

# 2. 检查登录状态
$account = az account show 2>$null
if (-not $account) {
    Write-Host "🔑 请登录 Azure..." -ForegroundColor Yellow
    az login
}

# 3. 显示当前订阅
$subInfo = az account show --query "{Name:name, Id:id}" -o tsv
Write-Host "✅ 当前订阅: $subInfo" -ForegroundColor Green

# 4. 创建资源组
Write-Host ""
Write-Host "📦 创建资源组..." -ForegroundColor Yellow
az group create --name $ResourceGroup --location $Location -o table

# 5. 部署 Bicep 模板
Write-Host ""
Write-Host "🏗️  部署 Azure 资源 (Bicep)..." -ForegroundColor Yellow
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
$bicepFile = Join-Path $scriptPath "main.bicep"

az deployment group create `
    --resource-group $ResourceGroup `
    --template-file $bicepFile `
    --parameters appName=$AppName location=$Location `
    --query "properties.outputs" -o table

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 部署失败！" -ForegroundColor Red
    exit 1
}

# 6. 构建前端
Write-Host ""
Write-Host "🔨 构建前端..." -ForegroundColor Yellow
$projectRoot = Split-Path -Parent $scriptPath
Set-Location (Join-Path $projectRoot "client")
npm install
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 前端构建失败！" -ForegroundColor Red
    exit 1
}

# 7. 打包并部署到 App Service
Write-Host ""
Write-Host "🚀 部署应用到 Azure App Service..." -ForegroundColor Yellow

# 创建部署包（包含 server 目录和 client/dist）
$deployDir = Join-Path $env:TEMP "mumu-deploy"
if (Test-Path $deployDir) { Remove-Item $deployDir -Recurse -Force }
New-Item -ItemType Directory -Path $deployDir -Force | Out-Null

# 复制 server 文件
Copy-Item (Join-Path $projectRoot "server\*") $deployDir -Recurse -Force

# 复制前端构建产物
New-Item -ItemType Directory -Path (Join-Path $deployDir "client\dist") -Force | Out-Null
Copy-Item (Join-Path $projectRoot "client\dist\*") (Join-Path $deployDir "client\dist") -Recurse -Force

# 创建 zip 包
$zipFile = Join-Path $env:TEMP "mumu-deploy.zip"
if (Test-Path $zipFile) { Remove-Item $zipFile -Force }
Compress-Archive -Path "$deployDir\*" -DestinationPath $zipFile -Force

# 部署
az webapp deploy --resource-group $ResourceGroup --name $AppName --src-path $zipFile --type zip

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 部署失败！" -ForegroundColor Red
    exit 1
}

# 清理
Remove-Item $deployDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $zipFile -Force -ErrorAction SilentlyContinue

# 8. 配置 App Service 启动命令
Write-Host ""
Write-Host "⚙️  配置启动命令..." -ForegroundColor Yellow
az webapp config set --resource-group $ResourceGroup --name $AppName `
    --startup-file "node server.js" `
    --web-sockets-enabled true

# 9. 获取应用 URL
$appUrl = az webapp show --resource-group $ResourceGroup --name $AppName --query "defaultHostName" -o tsv

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✅ 部署完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  🌐 访问地址: https://$appUrl" -ForegroundColor Cyan
Write-Host "  📊 Azure Portal: https://portal.azure.com/#@/resource/subscriptions/$(az account show --query id -o tsv)/resourceGroups/$ResourceGroup/overview"
Write-Host ""
Write-Host "  ⚠️  注意: 免费层(F1)每日仅 60 分钟 CPU 配额" -ForegroundColor Yellow
Write-Host "       测试好后建议升级到 B1 (Basic) 层" -ForegroundColor Yellow
Write-Host "       升级命令: az appservice plan update -g $ResourceGroup -n $AppName-plan --sku B1"
Write-Host ""
