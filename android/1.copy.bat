@echo off

cls

set dir=%~dp0

if "%cd%"=="%~dp0" goto next_step

%~d0

cd %dir%

:next_step

rd /q /s %dir%\app\build

for /f "delims=" %%i in ('dir /ad/b "%dir%\init\node_modules"') do (

	rd /q /s %dir%\..\node_modules\%%i
	
)

xcopy %dir%\init\node_modules %dir%\..\node_modules /Y /E

xcopy %dir%\init\copy %dir%\.. /Y /E

setlocal enabledelayedexpansion

set channel_des=vicpalm
set channel_src=vicpalm channel value

if "%channel_des%"=="" (
	set channel_des=vicpalm
)

set src=%dir%\init\AndroidManifest.xml.channel

set des=%dir%\app\src\main\AndroidManifest.xml

for /f "delims=" %%i in (%src%) do (
	set a=%%i
	set b=%%i
	set "b=!b:	= !"
	set "b=!b: =!"
	if "!b!"=="" (
		echo.>>$
	) else (
		if "!b!"==" " (
			echo.>>$
		) else (
			set "a=!a:%channel_src%=%channel_des%!"
			echo !a!>>$
		)
	)
)

move $ %des%

setlocal disabledelayedexpansion
