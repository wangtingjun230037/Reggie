Remove-Item 'C:\mysql\data\wtj.err' -ErrorAction SilentlyContinue
$p = Start-Process -FilePath 'C:\mysql\bin\mysqld.exe' -ArgumentList '--defaults-file=C:/mysql/my.ini' -RedirectStandardOutput 'd:\桌面\reggie\mysql_stdout.log' -RedirectStandardError 'd:\桌面\reggie\mysql_stderr.log' -PassThru -NoNewWindow
Write-Host "PID: $($p.Id)"
Start-Sleep -Seconds 10
$tcp = Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
if ($tcp) {
    Write-Host "Port 3306: $($tcp.State), PID: $($tcp.OwningProcess)"
} else {
    Write-Host "Port 3306 not listening"
}
$proc = Get-Process -Name mysqld -ErrorAction SilentlyContinue
if ($proc) {
    Write-Host "mysqld running: PID $($proc.Id)"
} else {
    Write-Host "mysqld not running"
}
