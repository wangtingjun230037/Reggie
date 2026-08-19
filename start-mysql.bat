@echo off
set MYSQL_BASEDIR=d:\桌面\mysql-9.7.1-winx64\mysql-9.7.1-winx64
set MYSQL_DATADIR=d:\桌面\mysql-9.7.1-winx64\mysql-9.7.1-winx64\data
cd /d "%MYSQL_BASEDIR%\bin"
mysqld.exe --defaults-file="%MYSQL_BASEDIR%\my.ini" --standalone
