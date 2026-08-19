$bytes = [System.IO.File]::ReadAllBytes('C:\reggie_proj\db_reggie.sql')
Write-Host "First 10 bytes (hex): " ([BitConverter]::ToString($bytes[0..9]))
$content = [System.IO.File]::ReadAllText('C:\reggie_proj\db_reggie.sql')
$lines = $content -split "`r?`n"
for ($i = 0; $i -lt 10; $i++) {
    Write-Host ("[{0}] {1}" -f $i, $lines[$i])
}
