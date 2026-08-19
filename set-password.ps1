$env:Path = "C:\mysql\bin;" + $env:Path
# 修改 root 密码
& mysql.exe -u root --execute "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '123456'; FLUSH PRIVILEGES;"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Native password failed, trying with caching_sha2_password..."
    & mysql.exe -u root --execute "ALTER USER 'root'@'localhost' IDENTIFIED BY '123456'; FLUSH PRIVILEGES;"
}
Write-Host "Password set"

# 测试连接
& mysql.exe -u root -p123456 --execute "SELECT VERSION();" 2>&1
