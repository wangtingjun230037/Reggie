@echo off
set MYSQL_BASEDIR=d:\桌面\mysql-9.7.1-winx64\mysql-9.7.1-winx64
(
echo [mysqld]
echo port=3306
echo basedir=%MYSQL_BASEDIR%
echo datadir=%MYSQL_BASEDIR%\data
echo max_connections=200
echo character-set-server=utf8mb4
echo default-storage-engine=INNODB
echo default_authentication_plugin=mysql_native_password
echo lc-messages-dir=%MYSQL_BASEDIR%\share
echo.
echo [client]
echo port=3306
echo default-character-set=utf8mb4
echo.
echo [mysql]
echo default-character-set=utf8mb4
) > "%MYSQL_BASEDIR%\my.ini"
echo my.ini created
type "%MYSQL_BASEDIR%\my.ini"
