$env:Path = "C:\mysql\bin;" + $env:Path

# 创建数据库
& mysql.exe -u root -p123456 --execute "CREATE DATABASE IF NOT EXISTS reggie CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;" 2>&1
Write-Host "Database created"

# 导入数据 - 使用 junction 路径避免中文问题
$sqlPath = "C:\reggie_proj\db_reggie.sql"
Get-Content $sqlPath -Raw | & mysql.exe -u root -p123456 reggie 2>&1
Write-Host "Import exit: $LASTEXITCODE"

# 显示表
& mysql.exe -u root -p123456 reggie --execute "SHOW TABLES;" 2>&1
