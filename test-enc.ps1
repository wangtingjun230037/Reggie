$bytes = [System.IO.File]::ReadAllBytes("C:\reggie_proj\db_reggie.sql")
# Find COMMENT ' (text)
$pattern = [System.Text.Encoding]::ASCII.GetBytes("COMMENT '")
$idx = -1
for ($i = 0; $i -lt $bytes.Length - $pattern.Length; $i++) {
    $match = $true
    for ($j = 0; $j -lt $pattern.Length; $j++) {
        if ($bytes[$i + $j] -ne $pattern[$j]) {
            $match = $false
            break
        }
    }
    if ($match) {
        $idx = $i + $pattern.Length
        break
    }
}
Write-Host "COMMENT at byte: $idx"
Write-Host "Next 20 bytes:" ([BitConverter]::ToString($bytes[$idx..($idx+19)]))
