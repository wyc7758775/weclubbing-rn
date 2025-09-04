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

copy .\app\gradle.properties %USERPROFILE%\.gradle\gradle.properties /y

setlocal enabledelayedexpansion

set channel_des=%1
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

set GRADLE_EXIT_CONSOLE=

call ./gradlew assembleRelease --console plain

if ERRORLEVEL 1 goto ERROR

mkdir %dir%\release

copy %dir%\app\build\outputs\apk\release\app-release.apk %dir%\release\%channel_des%-weclubbing-%Date:~0,4%%Date:~5,2%%Date:~8,2%.apk /y

echo SUCCESS
goto END
:ERROR
echo ERROR
:END
