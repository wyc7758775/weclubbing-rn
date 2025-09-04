@echo off

cls

set dir=%~dp0

if "%cd%"=="%~dp0" goto next_step

%~d0

cd %dir%

:next_step

set channel=%~n0

set "channel=%channel:release.=%"

set "channel=%channel:.bat=%"

call release.bat %channel%