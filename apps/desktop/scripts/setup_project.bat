@echo off
setlocal enabledelayedexpansion

echo [Step 1] Getting static IP from user...
set /p LOCAL_IP=Please enter your static IP address: 

echo Entered IP: !LOCAL_IP!

echo [Step 2] Updating CustomIP variable in URL.js...

set "URL_FILE=multi_product_web_application\public\URL.js"
if exist "%URL_FILE%" (
    break > "%URL_FILE%.tmp"
    for /f "usebackq delims=" %%A in ("%URL_FILE%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const CustomIP =" >nul
        if !errorlevel! == 0 (
            echo const CustomIP = "!LOCAL_IP!";>>"%URL_FILE%.tmp"
        ) else (
            echo(!line!>>"%URL_FILE%.tmp")
        )
    )
    move /Y "%URL_FILE%.tmp" "%URL_FILE%" >nul
    echo IP updated successfully.
) 

if exist "%URL_FILE%" (
    break > "%URL_FILE%.tmp"
    for /f "usebackq delims=" %%A in ("%URL_FILE%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const ENV_Value =" >nul
        if !errorlevel! == 0 (
            echo const ENV_Value = "ONPERMISE";>>"%URL_FILE%.tmp"
        ) else (
            echo(!line!>>"%URL_FILE%.tmp")
        )
    )
    move /Y "%URL_FILE%.tmp" "%URL_FILE%" >nul
    echo ON Permisses updated successfully.
) 

echo [Step 3] Provisioning Secure/Non Secure URL for API.
set /p SECURE_API= Do you want to use a secure API? (yes/no): 

echo Entered For secure API: !SECURE_API!

if exist "%URL_FILE%" (
    break > "%URL_FILE%.tmp"
    for /f "usebackq delims=" %%A in ("%URL_FILE%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const SECURE_API_URL =" >nul
        if !errorlevel! == 0 (
            echo const SECURE_API_URL = "!SECURE_API!";>>"%URL_FILE%.tmp"
        ) else (
            echo(!line!>>"%URL_FILE%.tmp")
        )
    )
    move /Y "%URL_FILE%.tmp" "%URL_FILE%" >nul
    echo API Url updated successfully.
) 


echo [Step 4] Provisioning Secure/Non Secure URL for APP SERVER.
set /p SECURE_APP_SERVER_URL= Do you want to use a secure APP SECURE_APP_SERVER? (yes/no): 

echo Entered For secure APP SERVER: !SECURE_APP_SERVER_URL!

if exist "%URL_FILE%" (
    break > "%URL_FILE%.tmp"
    for /f "usebackq delims=" %%A in ("%URL_FILE%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const SECURE_APP_SERVER_URL =" >nul
        if !errorlevel! == 0 (
            echo const SECURE_APP_SERVER_URL = "!SECURE_APP_SERVER_URL!";>>"%URL_FILE%.tmp"
        ) else (
            echo(!line!>>"%URL_FILE%.tmp")
        )
    )
    move /Y "%URL_FILE%.tmp" "%URL_FILE%" >nul
    echo APP SERVER Url updated successfully.
) 

echo [Step 5] Provisioning Multi/Multi + Smart Panel.
set /p MULTI_SMART_PANEL= Do you want to use a multi product + smart panel web app? (yes/no): 

echo Entered For MULTI APPLICATION: !MULTI_SMART_PANEL!

if exist "%URL_FILE%" (
    break > "%URL_FILE%.tmp"
    for /f "usebackq delims=" %%A in ("%URL_FILE%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const MULTI_SMART_PANEL =" >nul
        if !errorlevel! == 0 (
            echo const MULTI_SMART_PANEL = "!MULTI_SMART_PANEL!";>>"%URL_FILE%.tmp"
        ) else (
            echo(!line!>>"%URL_FILE%.tmp")
        )
    )
    move /Y "%URL_FILE%.tmp" "%URL_FILE%" >nul
    echo Application configured successfully.
) 

set "PROJECT_URL=multi_product_web_application\src\constants.js"
if exist "%PROJECT_URL%" (
    break > "%PROJECT_URL%.tmp"
    for /f "usebackq delims=" %%A in ("%PROJECT_URL%") do (
        set "line=%%A"
        echo !line! | findstr /b /c:"const MULTI_SMART_PANEL =" >nul
        if !errorlevel! == 0 (
            echo const MULTI_SMART_PANEL = "!MULTI_SMART_PANEL!";>>"%PROJECT_URL%.tmp"
        ) else (
            echo(!line!>>"%PROJECT_URL%.tmp")
        )
    )
    move /Y "%PROJECT_URL%.tmp" "%PROJECT_URL%" >nul
    echo PROJECT_URL Application configured successfully.
) 


echo [Step 6] Copying SSL files...

set "SRC_SSL=C:\data\ssl"
set "DEST_SSL=multi_product_web_application\public\assets\cert"

if exist "%SRC_SSL%" (
    xcopy /Y /E /I "%SRC_SSL%\*" "%DEST_SSL%\" >nul
    echo SSL files copied successfully.
) else (
    echo ERROR: Source SSL path not found: %SRC_SSL%
    exit /b 1
)

echo [Step 7] Running npm install...

cd /multi_product_web_application
call npm install --f

echo [Step 8] Removing existing dist folder (if any) before build...

if exist dist rmdir /s /q dist

echo [Step 9] Running npm build...

call npm run build-desktop:WIN

echo [Step 10] Printing location of generated EXE...

echo Build complete. The EXE should be located at:
powershell -Command "Write-Host 'multi_product_web_application\dist\Multi Product Web Application Setup 0.1.0.exe' -ForegroundColor Cyan"

endlocal
pause
