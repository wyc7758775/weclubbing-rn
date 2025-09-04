@echo off

cls

set dir=%~dp0

if "%cd%"=="%~dp0" goto next_step

%~d0

cd %dir%

:next_step

copy %dir%\init\package.json.bak %dir%\..\package.json /y

cd ..

npm install

cd android