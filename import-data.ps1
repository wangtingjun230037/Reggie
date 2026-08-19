$src = "C:\reggie_proj\db_reggie.sql"
$dst = "C:\reggie_proj\reggie_clean.sql"

# 原文件实际就是 UTF-8
$utf8 = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText($src, $utf8)
$content = $content -replace 'USE reggie\s*', "USE reggie;`n"
$content = $content.TrimStart()

# 写为 UTF-8 无 BOM
$writer = New-Object System.IO.StreamWriter($dst, $false, [System.Text.UTF8Encoding]::new($false))
$writer.Write($content)
$writer.Close()
Write-Host "Wrote to $dst"

# 验证
$bytes = [System.IO.File]::ReadAllBytes($dst)
Write-Host "First 30 bytes:" ([BitConverter]::ToString($bytes[0..29]))
Write-Host "Has BOM:" ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)

# 导入
Get-Content $dst -Raw | & 'C:\mysql\bin\mysql.exe' -u root -p123456 --default-character-set=utf8mb4 --force reggie 2>&1
Write-Host "Import Exit: $LASTEXITCODE"

& 'C:\mysql\bin\mysql.exe' -u root -p123456 reggie --execute "SHOW TABLES;"
