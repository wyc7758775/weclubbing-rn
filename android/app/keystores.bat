@echo off

cls

set dir=%~dp0

if "%cd%"=="%~dp0" goto next_step

%~d0

cd %dir%

:next_step

keytool -genkey -v -keystore release.keystore -alias weclubbing -keyalg RSA -keysize 2048 -validity 10000