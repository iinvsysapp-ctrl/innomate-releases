@echo off
setlocal enabledelayedexpansion

:: Default values
set "PLATFORM=android"
set "BUILD_TYPE="

:: Parse command line arguments
:parse_args
if "%~1"=="" goto :args_done
if /i "%~1"=="--platform" (
    set "PLATFORM=%~2"
    shift
    shift
    goto :parse_args
)
if /i "%~1"=="--android" (
    set "PLATFORM=android"
    shift
    goto :parse_args
)
if /i "%~1"=="--ios" (
    set "PLATFORM=ios"
    shift
    goto :parse_args
)
if /i "%~1"=="--both" (
    set "PLATFORM=both"
    shift
    goto :parse_args
)
if /i "%~1"=="--debug" (
    set "BUILD_TYPE=debug"
    shift
    goto :parse_args
)
if /i "%~1"=="--release" (
    set "BUILD_TYPE=release"
    shift
    goto :parse_args
)
echo Unknown option: %~1
echo Usage: build.bat [--platform android^|ios^|both] [--debug^|--release]
exit /b 1

:args_done

echo ===================================================
echo    Multi-Platform Build Script
echo ===================================================
echo.

:: Ask user for build type if not provided
if "%BUILD_TYPE%"=="" (
    echo Please select build type:
    echo 1^) Debug
    echo 2^) Release
    echo.
    set /p choice="Enter your choice (1 or 2): "
    
    if "!choice!"=="1" (
        set "BUILD_TYPE=debug"
        echo Selected: Debug build
    ) else if "!choice!"=="2" (
        set "BUILD_TYPE=release"
        echo Selected: Release build
    ) else (
        echo Invalid choice. Defaulting to Debug build.
        set "BUILD_TYPE=debug"
    )
    echo.
)

:: Get current directory
set "CURRENT_DIR=%CD%"

:: Handle Web and Desktop based on build type
if "%BUILD_TYPE%"=="release" (
    echo [Step 1] Building Web and Desktop ^(Release^) in separate windows...
    echo.
    
    :: Create Web build script
    echo @echo off > "%CURRENT_DIR%\web_release_build.bat"
    echo echo Building Web Application ^(Release^)... >> "%CURRENT_DIR%\web_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\web_release_build.bat"
    echo npm run build >> "%CURRENT_DIR%\web_release_build.bat"
    echo if %%ERRORLEVEL%% EQU 0 ^( >> "%CURRENT_DIR%\web_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\web_release_build.bat"
    echo     echo [SUCCESS] Web build completed! >> "%CURRENT_DIR%\web_release_build.bat"
    echo ^) else ^( >> "%CURRENT_DIR%\web_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\web_release_build.bat"
    echo     echo [ERROR] Web build failed! >> "%CURRENT_DIR%\web_release_build.bat"
    echo ^) >> "%CURRENT_DIR%\web_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\web_release_build.bat"
    echo pause >> "%CURRENT_DIR%\web_release_build.bat"
    
    :: Create Desktop build script
    echo @echo off > "%CURRENT_DIR%\desktop_release_build.bat"
    echo echo Building Desktop Application ^(Release^)... >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo npm run build >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo if %%ERRORLEVEL%% EQU 0 ^( >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo     echo [SUCCESS] Desktop build completed! >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo ^) else ^( >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo     echo [ERROR] Desktop build failed! >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo ^) >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\desktop_release_build.bat"
    echo pause >> "%CURRENT_DIR%\desktop_release_build.bat"
    
    :: Open Web build in new window
    echo Opening window for Web build...
    start "Web Build (Release)" cmd /k "cd /d "%CURRENT_DIR%\apps\web" && "%CURRENT_DIR%\web_release_build.bat""
    echo [OK] Web build window opened
    
    timeout /t 2 /nobreak >nul
    
    :: Open Desktop build in new window
    echo Opening window for Desktop build...
    start "Desktop Build (Release)" cmd /k "cd /d "%CURRENT_DIR%\apps\desktop" && "%CURRENT_DIR%\desktop_release_build.bat""
    echo [OK] Desktop build window opened
    
    echo.
    echo Waiting for Web and Desktop builds to complete...
    echo ^(Check the separate command windows for progress^)
    echo.
    
    timeout /t 5 /nobreak >nul
    
) else (
    :: Debug mode
    echo [Step 1] Starting Web and Desktop ^(Dev Mode^)...
    echo.
    
    :: Open Web dev server
    echo Opening separate window for Web dev server...
    start "Web Dev Server" cmd /k "cd /d "%CURRENT_DIR%\apps\web" && echo Web Dev Server && echo. && npm run debug"
    echo [OK] Web window opened
    
    timeout /t 1 /nobreak >nul
    
    :: Open Desktop app
    echo Opening separate window for Desktop app...
    start "Desktop Application" cmd /k "cd /d "%CURRENT_DIR%\apps\desktop" && echo Desktop Application && echo. && npm run start-desktop:WIN"
    echo [OK] Desktop window opened
    
    echo.
    timeout /t 2 /nobreak >nul
)

:: Step 2: Build/Run Mobile
echo [Step 2] Mobile ^(%PLATFORM%^) - %BUILD_TYPE% mode
echo.

if "%BUILD_TYPE%"=="release" (
    :: RELEASE MODE
    if "%PLATFORM%"=="android" (
        call :build_android_release
    ) else if "%PLATFORM%"=="ios" (
        call :build_ios_release
    ) else if "%PLATFORM%"=="both" (
        call :build_android_release
        timeout /t 2 /nobreak >nul
        call :build_ios_release
    )
    
    echo.
    echo ===================================================
    echo    Build processes started in separate windows
    echo ===================================================
    echo.
    echo Active Build Windows:
    echo   [Web] Web Build ^(Release^)
    echo   [Desktop] Desktop Build ^(Release^)
    
    if "%PLATFORM%"=="android" (
        echo   [Mobile] Android Build ^(Release^)
    ) else if "%PLATFORM%"=="ios" (
        echo   [Mobile] iOS Build ^(Release^)
    ) else if "%PLATFORM%"=="both" (
        echo   [Mobile] Android Build ^(Release^)
        echo   [Mobile] iOS Build ^(Release^)
    )
    
    echo.
    echo Tips:
    echo   * Each build runs in its own isolated window
    echo   * Monitor progress in each command window
    echo   * Build outputs will be shown in the respective windows
    echo   * This approach helps avoid resource conflicts
    echo.
    echo All builds are now running independently!
    echo You can close this window - builds will continue.
    echo.
    
) else (
    :: DEBUG MODE
    if "%PLATFORM%"=="android" (
        call :debug_android
    ) else if "%PLATFORM%"=="ios" (
        call :debug_ios
    ) else if "%PLATFORM%"=="both" (
        call :debug_both
    )
    
    echo.
    echo ===================================================
    echo    All windows opened successfully!
    echo ===================================================
    echo.
    echo Running Services in Separate Windows:
    echo   [Web] Window 1: Web Dev Server
    echo   [Desktop] Window 2: Desktop Application
    
    if "%PLATFORM%"=="android" (
        echo   [Mobile] Window 3: Android App
    ) else if "%PLATFORM%"=="ios" (
        echo   [Mobile] Window 3: Metro Bundler ^(iOS^)
        echo   [Mobile] Window 4: iOS App
    ) else if "%PLATFORM%"=="both" (
        echo   [Mobile] Window 3: Metro Bundler
        echo   [Mobile] Window 4: Android App
        echo   [Mobile] Window 5: iOS App
    )
    
    echo.
    echo Tips:
    echo   * Each platform runs in its own command window
    echo   * You can see logs in each respective window
    echo   * Close any window to stop that specific service
    echo   * Press 'r' in Metro window to reload apps
    echo   * Press 'd' in Metro window for developer menu
    echo.
    echo All development servers are now running!
    echo You can close this window - all services will keep running.
    echo.
)

goto :end

:: ============================================================================
:: FUNCTIONS
:: ============================================================================

:build_android_release
    echo Opening window for Android release build...
    
    :: Create Android build script
    echo @echo off > "%CURRENT_DIR%\android_release_build.bat"
    echo echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo    Android Release Build >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo Step 1: Cleaning build... >> "%CURRENT_DIR%\android_release_build.bat"
    echo gradlew clean >> "%CURRENT_DIR%\android_release_build.bat"
    echo if %%ERRORLEVEL%% EQU 0 ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo [SUCCESS] Clean completed >> "%CURRENT_DIR%\android_release_build.bat"
    echo ^) else ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo [ERROR] Clean failed! >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo     pause >> "%CURRENT_DIR%\android_release_build.bat"
    echo     exit /b 1 >> "%CURRENT_DIR%\android_release_build.bat"
    echo ^) >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo Step 2: Stopping Gradle daemon... >> "%CURRENT_DIR%\android_release_build.bat"
    echo gradlew --stop >> "%CURRENT_DIR%\android_release_build.bat"
    echo timeout /t 3 /nobreak ^>nul >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo Step 3: Building release APK... >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo This may take several minutes... >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo gradlew assembleRelease >> "%CURRENT_DIR%\android_release_build.bat"
    echo if %%ERRORLEVEL%% EQU 0 ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo    [SUCCESS] Android Release Build Completed! >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo     if exist "app\build\outputs\apk\release\app-release.apk" ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo         echo [APK] Location: %%CD%%\app\build\outputs\apk\release\ >> "%CURRENT_DIR%\android_release_build.bat"
    echo         for %%%%A in ^("app\build\outputs\apk\release\app-release.apk"^) do echo [APK] Size: %%%%~zA bytes >> "%CURRENT_DIR%\android_release_build.bat"
    echo     ^) else ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo         echo [ERROR] APK file not found! >> "%CURRENT_DIR%\android_release_build.bat"
    echo     ^) >> "%CURRENT_DIR%\android_release_build.bat"
    echo ^) else ^( >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo    [ERROR] Android Build Failed! >> "%CURRENT_DIR%\android_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\android_release_build.bat"
    echo ^) >> "%CURRENT_DIR%\android_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\android_release_build.bat"
    echo pause >> "%CURRENT_DIR%\android_release_build.bat"
    
    :: Open Android build window
    start "Android Release Build" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile\android" && "%CURRENT_DIR%\android_release_build.bat""
    echo [OK] Android build window opened
    echo.
    echo The Android build is running in a separate window.
    echo Check the command window for build progress and results.
    goto :eof

:build_ios_release
    echo Opening window for iOS release build...
    
    :: Create iOS build script
    echo @echo off > "%CURRENT_DIR%\ios_release_build.bat"
    echo echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo    iOS Release Build >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo Building for iOS ^(Release^)... >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo This may take several minutes... >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo npm run build:ios >> "%CURRENT_DIR%\ios_release_build.bat"
    echo if %%ERRORLEVEL%% EQU 0 ^( >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo    [SUCCESS] iOS Release Build Completed! >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo [Build] Location: %%CD%%\ios\build\ >> "%CURRENT_DIR%\ios_release_build.bat"
    echo ^) else ^( >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo    [ERROR] iOS Build Failed! >> "%CURRENT_DIR%\ios_release_build.bat"
    echo     echo =================================================== >> "%CURRENT_DIR%\ios_release_build.bat"
    echo ^) >> "%CURRENT_DIR%\ios_release_build.bat"
    echo echo. >> "%CURRENT_DIR%\ios_release_build.bat"
    echo pause >> "%CURRENT_DIR%\ios_release_build.bat"
    
    :: Open iOS build window
    start "iOS Release Build" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && "%CURRENT_DIR%\ios_release_build.bat""
    echo [OK] iOS build window opened
    echo.
    echo The iOS build is running in a separate window.
    echo Check the command window for build progress and results.
    goto :eof

:debug_android
    echo Opening window for Android development...
    echo.
    
    :: Android App Runner
    start "Android App Runner" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo Android App Runner && echo. && npm run debug-android"
    echo [OK] Android app window opened
    goto :eof

:debug_ios
    echo Opening windows for iOS development...
    echo.
    
    :: Metro Bundler
    start "Metro Bundler - iOS" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo Metro Bundler - iOS && echo. && npx react-native start"
    echo [OK] Metro Bundler window opened
    
    timeout /t 3 /nobreak >nul
    
    :: iOS App Runner
    start "iOS App Runner" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo iOS App Runner && echo. && echo Waiting for Metro to start... && timeout /t 8 /nobreak && echo Launching iOS simulator... && npx react-native run-ios && echo. && echo iOS app launched!"
    echo [OK] iOS app window opened
    goto :eof

:debug_both
    echo Opening windows for both Android and iOS development...
    echo.
    
    :: Metro Bundler (shared)
    start "Metro Bundler - Android & iOS" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo Metro Bundler - Android ^& iOS && echo. && npx react-native start"
    echo [OK] Metro Bundler window opened
    
    timeout /t 3 /nobreak >nul
    
    :: Android App Runner
    start "Android App Runner" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo Android App Runner && echo. && echo Waiting for Metro to start... && timeout /t 8 /nobreak && echo Checking Android devices... && adb devices && echo. && echo Launching Android app... && npx react-native run-android && echo. && echo Android app launched!"
    echo [OK] Android app window opened
    
    timeout /t 2 /nobreak >nul
    
    :: iOS App Runner
    start "iOS App Runner" cmd /k "cd /d "%CURRENT_DIR%\apps\mobile" && echo iOS App Runner && echo. && echo Waiting for Metro to start... && timeout /t 10 /nobreak && echo Launching iOS simulator... && npx react-native run-ios && echo. && echo iOS app launched!"
    echo [OK] iOS app window opened
    goto :eof

:end
endlocal
exit /b 0