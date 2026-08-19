$bytes = [System.IO.File]::ReadAllBytes("C:\reggie_proj\reggie_clean.sql")
$start = 250
$end = 300
$sb = New-Object System.Text.StringBuilder
for ($i = $start; $i -lt $end; $i++) {
    [void]$sb.AppendFormat("{0:X2} ", $bytes[$i])
}
Write-Host "Bytes $start-$end :" $sb.ToString()
