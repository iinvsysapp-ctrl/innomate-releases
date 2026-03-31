# #!/bin/bash

# set -e  # Exit on error

# # Colors for output
# GREEN='\033[0;32m'
# BLUE='\033[0;34m'
# RED='\033[0;31m'
# YELLOW='\033[1;33m'
# CYAN='\033[0;36m'
# NC='\033[0m' # No Color

# # Default values
# PLATFORM="android"
# BUILD_TYPE=""

# # Array to store terminal PIDs
# declare -a TERMINAL_PIDS=()

# # Parse command line arguments
# while [[ $# -gt 0 ]]; do
#   case $1 in
#     --platform)
#       PLATFORM="$2"
#       shift 2
#       ;;
#     --android)
#       PLATFORM="android"
#       shift
#       ;;
#     --ios)
#       PLATFORM="ios"
#       shift
#       ;;
#     --both)
#       PLATFORM="both"
#       shift
#       ;;
#     --debug)
#       BUILD_TYPE="debug"
#       shift
#       ;;
#     --release)
#       BUILD_TYPE="release"
#       shift
#       ;;
#     *)
#       echo -e "${RED}Unknown option: $1${NC}"
#       echo "Usage: ./build.sh [--platform android|ios|both] [--debug|--release]"
#       exit 1
#       ;;
#   esac
# done

# echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
# echo -e "${BLUE}   Multi-Platform Build Script${NC}"
# echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
# echo ""

# # Ask user for build type if not provided
# if [ -z "$BUILD_TYPE" ]; then
#     echo -e "${CYAN}Please select build type:${NC}"
#     echo -e "${YELLOW}1)${NC} Debug"
#     echo -e "${YELLOW}2)${NC} Release"
#     echo ""
#     read -p "Enter your choice (1 or 2): " choice
    
#     case $choice in
#         1)
#             BUILD_TYPE="debug"
#             echo -e "${GREEN}✓ Selected: Debug build${NC}"
#             ;;
#         2)
#             BUILD_TYPE="release"
#             echo -e "${GREEN}✓ Selected: Release build${NC}"
#             ;;
#         *)
#             echo -e "${RED}Invalid choice. Defaulting to Debug build.${NC}"
#             BUILD_TYPE="debug"
#             ;;
#     esac
#     echo ""
# fi

# # Convert build type to uppercase for display
# BUILD_TYPE_UPPER=$(echo "$BUILD_TYPE" | tr '[:lower:]' '[:upper:]')

# # Function to detect terminal emulator
# detect_terminal() {
#     if command -v gnome-terminal &> /dev/null; then
#         echo "gnome-terminal"
#     elif command -v xfce4-terminal &> /dev/null; then
#         echo "xfce4-terminal"
#     elif command -v konsole &> /dev/null; then
#         echo "konsole"
#     elif command -v xterm &> /dev/null; then
#         echo "xterm"
#     elif command -v terminator &> /dev/null; then
#         echo "terminator"
#     elif [[ "$OSTYPE" == "darwin"* ]]; then
#         echo "macos-terminal"
#     else
#         echo "none"
#     fi
# }

# # Function to open a new terminal window with a command
# open_terminal() {
#     local title="$1"
#     local command="$2"
#     local terminal=$(detect_terminal)
    
#     case $terminal in
#         gnome-terminal)
#             gnome-terminal --title="$title" -- bash -c "$command; exec bash" &
#             ;;
#         xfce4-terminal)
#             xfce4-terminal --title="$title" -e "bash -c '$command; exec bash'" &
#             ;;
#         konsole)
#             konsole --title "$title" -e bash -c "$command; exec bash" &
#             ;;
#         xterm)
#             xterm -T "$title" -e bash -c "$command; exec bash" &
#             ;;
#         terminator)
#             terminator -T "$title" -e "bash -c '$command; exec bash'" &
#             ;;
#         macos-terminal)
#             # Escape the command properly for AppleScript
#             local escaped_cmd=$(printf '%s' "$command" | sed 's/\\/\\\\/g; s/"/\\"/g')
#             osascript <<EOF &
# tell application "Terminal"
#     do script "$escaped_cmd"
#     set custom title of front window to "$title"
# end tell
# EOF
#             ;;
#         *)
#             echo -e "${RED}No supported terminal emulator found!${NC}"
#             echo -e "${YELLOW}Supported terminals: gnome-terminal, xfce4-terminal, konsole, xterm, terminator${NC}"
#             echo -e "${YELLOW}On macOS: Terminal.app will be used${NC}"
#             return 1
#             ;;
#     esac
    
#     TERMINAL_PIDS+=($!)
#     return 0
# }

# # Handle Web and Desktop based on build type
# if [ "$BUILD_TYPE" = "release" ]; then
#     # Step 1: Build Web and Desktop for Release
#     echo -e "${YELLOW}📦 Step 1: Building Web and Desktop (Release)...${NC}"
#     echo ""

#     npm run build &
#     WEB_DESKTOP_PID=$!

#     wait $WEB_DESKTOP_PID
#     if [ $? -eq 0 ]; then
#         echo -e "${GREEN}✅ Web and Desktop builds completed successfully!${NC}"
#         echo ""
#     else
#         echo -e "${RED}❌ Web/Desktop build failed!${NC}"
#         exit 1
#     fi
# else
#     # Debug mode - Open separate terminals for Web and Desktop
#     echo -e "${YELLOW}🚀 Step 1: Starting Web and Desktop (Dev Mode)...${NC}"
#     echo ""
    
#     # Get current directory
#     CURRENT_DIR=$(pwd)
    
#     # Open terminal for Web
#     echo -e "${CYAN}Opening separate terminal for Web dev server...${NC}"
#     WEB_COMMAND="cd '$CURRENT_DIR/apps/web' && echo 'Web Dev Server' && echo '' && npm run debug"
#     if open_terminal "Web Dev Server" "$WEB_COMMAND"; then
#         echo -e "${GREEN}✅ Web terminal opened${NC}"
#     else
#         exit 1
#     fi
    
#     sleep 1
    
#     # Open terminal for Desktop
#     echo -e "${CYAN}Opening separate terminal for Desktop app...${NC}"
#     DESKTOP_COMMAND="cd '$CURRENT_DIR/apps/desktop' && echo 'Desktop Application' && echo '' && npm run start-desktop:WIN"
#     if open_terminal "Desktop Application" "$DESKTOP_COMMAND"; then
#         echo -e "${GREEN}✅ Desktop terminal opened${NC}"
#     else
#         exit 1
#     fi
    
#     echo ""
#     sleep 2
# fi

# # Step 2: Build/Run Mobile
# if [ "$BUILD_TYPE" = "debug" ]; then
#     echo -e "${YELLOW}📱 Step 2: Starting Mobile (${PLATFORM}) - ${BUILD_TYPE_UPPER} mode${NC}"
#     echo ""
    
#     # Get current directory
#     CURRENT_DIR=$(pwd)
    
#     case $PLATFORM in
#       android)
#         echo -e "${CYAN}Opening terminals for Android development...${NC}"
#         echo ""
        
#         # Terminal 1: Metro Bundler for Android
#         # METRO_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Metro Bundler - Android' && echo '' && npm run debug-android"
#         # if open_terminal "Metro Bundler - Android" "$METRO_COMMAND"; then
#         #     echo -e "${GREEN}✅ Metro Bundler terminal opened${NC}"
#         # fi
        
#         # sleep 3
        
#         # Terminal 2: Android App Runner
#         ANDROID_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Android App Runner' && echo '' && npm run debug-android && exec bash"
#         if open_terminal "Android App Runner" "$ANDROID_COMMAND"; then
#             echo -e "${GREEN}✅ Android app terminal opened${NC}"
#         fi
#         ;;
        
#       ios)
#         echo -e "${CYAN}Opening terminals for iOS development...${NC}"
#         echo ""
        
#         # Terminal 1: Metro Bundler for iOS
#         METRO_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Metro Bundler - iOS' && echo '' && npx react-native start"
#         if open_terminal "Metro Bundler - iOS" "$METRO_COMMAND"; then
#             echo -e "${GREEN}✅ Metro Bundler terminal opened${NC}"
#         fi
        
#         sleep 3
        
#         # Terminal 2: iOS App Runner
#         IOS_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'iOS App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 8 && echo 'Launching iOS simulator...' && npx react-native run-ios && echo '' && echo 'iOS app launched! This terminal will stay open for logs.' && exec bash"
#         if open_terminal "iOS App Runner" "$IOS_COMMAND"; then
#             echo -e "${GREEN}✅ iOS app terminal opened${NC}"
#         fi
#         ;;
        
#       both)
#         echo -e "${CYAN}Opening terminals for both Android and iOS development...${NC}"
#         echo ""
        
#         # Terminal 1: Metro Bundler (shared)
#         METRO_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Metro Bundler - Android & iOS' && echo '' && npx react-native start"
#         if open_terminal "Metro Bundler - Android & iOS" "$METRO_COMMAND"; then
#             echo -e "${GREEN}✅ Metro Bundler terminal opened${NC}"
#         fi
        
#         sleep 3
        
#         # Terminal 2: Android App Runner
#         ANDROID_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Android App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 8 && echo 'Checking Android devices...' && adb devices && echo '' && echo 'Launching Android app...' && npx react-native run-android && echo '' && echo 'Android app launched! This terminal will stay open for logs.' && exec bash"
#         if open_terminal "Android App Runner" "$ANDROID_COMMAND"; then
#             echo -e "${GREEN}✅ Android app terminal opened${NC}"
#         fi
        
#         sleep 2
        
#         # Terminal 3: iOS App Runner
#         IOS_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'iOS App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 10 && echo 'Launching iOS simulator...' && npx react-native run-ios && echo '' && echo 'iOS app launched! This terminal will stay open for logs.' && exec bash"
#         if open_terminal "iOS App Runner" "$IOS_COMMAND"; then
#             echo -e "${GREEN}✅ iOS app terminal opened${NC}"
#         fi
#         ;;
#     esac
    
#     echo ""
#     echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
#     echo -e "${GREEN}   ✅ All terminals opened successfully!${NC}"
#     echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
#     echo ""
#     echo -e "${BLUE}Running Services in Separate Terminals:${NC}"
#     echo -e "  🌐 Terminal 1: Web Dev Server"
#     echo -e "  🖥️  Terminal 2: Desktop Application"
    
#     if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "both" ]; then
#         echo -e "  📱 Terminal 3: Metro Bundler (Android)"
#         echo -e "  📱 Terminal 4: Android App"
#     fi
    
#     if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "both" ]; then
#         if [ "$PLATFORM" = "both" ]; then
#             echo -e "  📱 Terminal 5: iOS App"
#         else
#             echo -e "  📱 Terminal 3: Metro Bundler (iOS)"
#             echo -e "  📱 Terminal 4: iOS App"
#         fi
#     fi
    
#     echo ""
#     echo -e "${YELLOW}💡 Tips:${NC}"
#     echo -e "  • Each platform runs in its own terminal window"
#     echo -e "  • You can see logs in each respective terminal"
#     echo -e "  • Close any terminal to stop that specific service"
#     echo -e "  • Press 'r' in Metro terminal to reload apps"
#     echo -e "  • Press 'd' in Metro terminal for developer menu"
#     echo ""
#     echo -e "${CYAN}All development servers are now running!${NC}"
#     echo -e "${GREEN}You can close this terminal - all services will keep running.${NC}"
#     echo ""
    
#     exit 0
# fi

# # Release mode continues here
# echo -e "${YELLOW}📱 Step 2: Mobile (${PLATFORM}) - ${BUILD_TYPE_UPPER} mode${NC}"
# echo ""

# case $PLATFORM in
#   android)
#     # Release build for Android
#     cd apps/mobile/android
#     echo -e "${BLUE}Cleaning Android build...${NC}"
#     ./gradlew clean
#     if [ $? -ne 0 ]; then
#         echo -e "${RED}❌ Gradle clean failed!${NC}"
#         exit 1
#     fi
    
#     echo ""
#     echo -e "${BLUE}Building for Android (Release)...${NC}"
#     ./gradlew assembleRelease
    
#     if [ $? -eq 0 ]; then
#         APK_PATH="app/build/outputs/apk/release/app-release.apk"
#         echo -e "${GREEN}✅ Android release build completed successfully!${NC}"
#         echo -e "${GREEN}📦 APK location: apps/mobile/android/app/build/outputs/apk/release/${NC}"
        
#         # Show APK size
#         if [ -f "$APK_PATH" ]; then
#             APK_SIZE=$(du -h "$APK_PATH" | cut -f1)
#             echo -e "${CYAN}📊 APK size: ${APK_SIZE}${NC}"
#         fi
#     else
#         echo -e "${RED}❌ Android build failed!${NC}"
#         exit 1
#     fi
    
#     cd ../../..
#     ;;
    
#   ios)
#     # Release build for iOS
#     cd apps/mobile
    
#     echo -e "${BLUE}Building for iOS (Release)...${NC}"
#     npm run build:ios
    
#     if [ $? -eq 0 ]; then
#         echo -e "${GREEN}✅ iOS release build completed successfully!${NC}"
#         echo -e "${GREEN}📦 Build location: apps/mobile/ios/build/${NC}"
#     else
#         echo -e "${RED}❌ iOS build failed!${NC}"
#         exit 1
#     fi
    
#     cd ../..
#     ;;
    
#   both)
#     # Release build for both platforms
#     cd apps/mobile/android
    
#     # Android
#     echo -e "${BLUE}Cleaning Android build...${NC}"
#     ./gradlew clean
#     echo ""
#     echo -e "${BLUE}Building for Android (Release)...${NC}"
#     ./gradlew assembleRelease
#     ANDROID_EXIT=$?
    
#     cd ../  # Go back to apps/mobile
    
#     # iOS
#     echo ""
#     echo -e "${BLUE}Building for iOS (Release)...${NC}"
#     npm run build:ios
#     IOS_EXIT=$?
    
#     if [ $ANDROID_EXIT -eq 0 ] && [ $IOS_EXIT -eq 0 ]; then
#         echo -e "${GREEN}✅ Both Android and iOS release builds completed successfully!${NC}"
#     else
#         echo -e "${RED}❌ Some mobile builds failed! Android: $ANDROID_EXIT, iOS: $IOS_EXIT${NC}"
#         exit 1
#     fi
    
#     cd ../..
#     ;;
# esac

# echo ""
# echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
# echo -e "${GREEN}   ✅ Process completed successfully!${NC}"
# echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
# echo ""
# echo -e "${BLUE}Configuration:${NC}"
# echo -e "  🔧 Build Type: ${BUILD_TYPE_UPPER}"
# echo -e "  📱 Platform: ${PLATFORM}"
# echo ""

# echo -e "${BLUE}Build Outputs:${NC}"
# echo -e "  📦 Web: apps/web/dist or apps/web/.next"
# echo -e "  🖥️  Desktop: apps/desktop/dist"

# if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "both" ]; then
#     echo -e "  📱 Android: apps/mobile/android/app/build/outputs/apk/release/"
# fi

# if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "both" ]; then
#     echo -e "  📱 iOS: apps/mobile/ios/build/"
# fi

# echo ""

#!/bin/bash

#!/bin/bash

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Default values
PLATFORM="android"
BUILD_TYPE=""

# Array to store terminal PIDs
declare -a TERMINAL_PIDS=()

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --platform)
      PLATFORM="$2"
      shift 2
      ;;
    --android)
      PLATFORM="android"
      shift
      ;;
    --ios)
      PLATFORM="ios"
      shift
      ;;
    --both)
      PLATFORM="both"
      shift
      ;;
    --debug)
      BUILD_TYPE="debug"
      shift
      ;;
    --release)
      BUILD_TYPE="release"
      shift
      ;;
    *)
      echo -e "${RED}Unknown option: $1${NC}"
      echo "Usage: ./build.sh [--platform android|ios|both] [--debug|--release]"
      exit 1
      ;;
  esac
done

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Multi-Platform Build Script${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""

# Ask user for build type if not provided
if [ -z "$BUILD_TYPE" ]; then
    echo -e "${CYAN}Please select build type:${NC}"
    echo -e "${YELLOW}1)${NC} Debug"
    echo -e "${YELLOW}2)${NC} Release"
    echo ""
    read -p "Enter your choice (1 or 2): " choice
    
    case $choice in
        1)
            BUILD_TYPE="debug"
            echo -e "${GREEN}✓ Selected: Debug build${NC}"
            ;;
        2)
            BUILD_TYPE="release"
            echo -e "${GREEN}✓ Selected: Release build${NC}"
            ;;
        *)
            echo -e "${RED}Invalid choice. Defaulting to Debug build.${NC}"
            BUILD_TYPE="debug"
            ;;
    esac
    echo ""
fi

# Convert build type to uppercase for display
BUILD_TYPE_UPPER=$(echo "$BUILD_TYPE" | tr '[:lower:]' '[:upper:]')

# Function to detect terminal emulator
detect_terminal() {
    if command -v gnome-terminal &> /dev/null; then
        echo "gnome-terminal"
    elif command -v xfce4-terminal &> /dev/null; then
        echo "xfce4-terminal"
    elif command -v konsole &> /dev/null; then
        echo "konsole"
    elif command -v xterm &> /dev/null; then
        echo "xterm"
    elif command -v terminator &> /dev/null; then
        echo "terminator"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "macos-terminal"
    else
        echo "none"
    fi
}

# Function to open a new terminal window with a command
open_terminal() {
    local title="$1"
    local command="$2"
    local terminal=$(detect_terminal)
    
    case $terminal in
        gnome-terminal)
            gnome-terminal --title="$title" -- bash -c "$command; exec bash" &
            ;;
        xfce4-terminal)
            xfce4-terminal --title="$title" -e "bash -c '$command; exec bash'" &
            ;;
        konsole)
            konsole --title "$title" -e bash -c "$command; exec bash" &
            ;;
        xterm)
            xterm -T "$title" -e bash -c "$command; exec bash" &
            ;;
        terminator)
            terminator -T "$title" -e "bash -c '$command; exec bash'" &
            ;;
        macos-terminal)
            # Escape the command properly for AppleScript
            local escaped_cmd=$(printf '%s' "$command" | sed 's/\\/\\\\/g; s/"/\\"/g')
            osascript <<EOF &
tell application "Terminal"
    do script "$escaped_cmd"
    set custom title of front window to "$title"
end tell
EOF
            ;;
        *)
            echo -e "${RED}No supported terminal emulator found!${NC}"
            echo -e "${YELLOW}Supported terminals: gnome-terminal, xfce4-terminal, konsole, xterm, terminator${NC}"
            echo -e "${YELLOW}On macOS: Terminal.app will be used${NC}"
            return 1
            ;;
    esac
    
    TERMINAL_PIDS+=($!)
    return 0
}

# Get current directory
CURRENT_DIR=$(pwd)

# Handle Web and Desktop based on build type
if [ "$BUILD_TYPE" = "release" ]; then
    # Step 1: Build Web and Desktop for Release in separate terminals
    echo -e "${YELLOW}📦 Step 1: Building Web and Desktop (Release) in separate terminals...${NC}"
    echo ""
    
    # Create Web build script
    WEB_SCRIPT="$CURRENT_DIR/web_release_build.sh"
    cat > "$WEB_SCRIPT" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}Building Web Application (Release)...${NC}"
echo ""

npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Web build completed!${NC}"
else
    echo ""
    echo -e "${RED}❌ Web build failed!${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
    
    chmod +x "$WEB_SCRIPT"
    
    # Create Desktop build script
    DESKTOP_SCRIPT="$CURRENT_DIR/desktop_release_build.sh"
    cat > "$DESKTOP_SCRIPT" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}Building Desktop Application (Release)...${NC}"
echo ""

npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Desktop build completed!${NC}"
else
    echo ""
    echo -e "${RED}❌ Desktop build failed!${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
    
    chmod +x "$DESKTOP_SCRIPT"
    
    # Open terminal for Web build
    echo -e "${CYAN}Opening terminal for Web build...${NC}"
    WEB_COMMAND="cd '$CURRENT_DIR/apps/web' && bash '$WEB_SCRIPT'"
    if open_terminal "Web Build (Release)" "$WEB_COMMAND"; then
        echo -e "${GREEN}✅ Web build terminal opened${NC}"
    else
        exit 1
    fi
    
    sleep 2
    
    # Open terminal for Desktop build
    echo -e "${CYAN}Opening terminal for Desktop build...${NC}"
    DESKTOP_COMMAND="cd '$CURRENT_DIR/apps/desktop' && bash '$DESKTOP_SCRIPT'"
    if open_terminal "Desktop Build (Release)" "$DESKTOP_COMMAND"; then
        echo -e "${GREEN}✅ Desktop build terminal opened${NC}"
    else
        exit 1
    fi
    
    echo ""
    echo -e "${YELLOW}Waiting for Web and Desktop builds to complete...${NC}"
    echo -e "${CYAN}(Check the separate terminal windows for progress)${NC}"
    echo ""
    
    # Wait a bit for builds to start
    sleep 5
    
else
    # Debug mode - Open separate terminals for Web and Desktop
    echo -e "${YELLOW}🚀 Step 1: Starting Web and Desktop (Dev Mode)...${NC}"
    echo ""
    
    # Open terminal for Web
    echo -e "${CYAN}Opening separate terminal for Web dev server...${NC}"
    WEB_COMMAND="cd '$CURRENT_DIR/apps/web' && echo -e '${BLUE}Web Dev Server${NC}' && echo '' && npm run debug"
    if open_terminal "Web Dev Server" "$WEB_COMMAND"; then
        echo -e "${GREEN}✅ Web terminal opened${NC}"
    else
        exit 1
    fi
    
    sleep 1
    
    # Open terminal for Desktop
    echo -e "${CYAN}Opening separate terminal for Desktop app...${NC}"
    DESKTOP_COMMAND="cd '$CURRENT_DIR/apps/desktop' && echo -e '${BLUE}Desktop Application${NC}' && echo '' && npm run start-desktop:WIN"
    if open_terminal "Desktop Application" "$DESKTOP_COMMAND"; then
        echo -e "${GREEN}✅ Desktop terminal opened${NC}"
    else
        exit 1
    fi
    
    echo ""
    sleep 2
fi

# Step 2: Build/Run Mobile
echo -e "${YELLOW}📱 Step 2: Mobile (${PLATFORM}) - ${BUILD_TYPE_UPPER} mode${NC}"
echo ""

if [ "$BUILD_TYPE" = "release" ]; then
    # RELEASE MODE - Run in separate terminals
    case $PLATFORM in
      android)
        echo -e "${CYAN}Opening terminal for Android release build...${NC}"
        
        # Create a temporary script for the build
        ANDROID_SCRIPT="$CURRENT_DIR/android_release_build.sh"
        cat > "$ANDROID_SCRIPT" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Android Release Build${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Step 1: Cleaning build...${NC}"
./gradlew clean

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Clean completed${NC}"
else
    echo -e "${RED}❌ Clean failed!${NC}"
    echo ""
    echo "Press Enter to close..."
    read
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 2: Stopping Gradle daemon...${NC}"
./gradlew --stop
sleep 3

echo ""
echo -e "${YELLOW}Step 3: Building release APK...${NC}"
echo -e "${CYAN}This may take several minutes...${NC}"
echo ""

./gradlew assembleRelease

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ Android Release Build Completed!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
    if [ -f "$APK_PATH" ]; then
        APK_SIZE=$(du -h "$APK_PATH" | cut -f1)
        echo -e "${CYAN}📦 APK Location: $(pwd)/app/build/outputs/apk/release/${NC}"
        echo -e "${CYAN}📊 APK Size: ${APK_SIZE}${NC}"
    else
        echo -e "${RED}❌ APK file not found!${NC}"
    fi
else
    echo ""
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
    echo -e "${RED}   ❌ Android Build Failed!${NC}"
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
        
        chmod +x "$ANDROID_SCRIPT"
        
        # Open terminal with the script
        ANDROID_COMMAND="cd '$CURRENT_DIR/apps/mobile/android' && bash '$ANDROID_SCRIPT'"
        
        if open_terminal "Android Release Build" "$ANDROID_COMMAND"; then
            echo -e "${GREEN}✅ Android build terminal opened${NC}"
            echo ""
            echo -e "${CYAN}The Android build is running in a separate terminal.${NC}"
            echo -e "${YELLOW}Check the terminal window for build progress and results.${NC}"
        else
            exit 1
        fi
        ;;
        
      ios)
        echo -e "${CYAN}Opening terminal for iOS release build...${NC}"
        
        # Create a temporary script for iOS build
        IOS_SCRIPT="$CURRENT_DIR/ios_release_build.sh"
        cat > "$IOS_SCRIPT" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   iOS Release Build${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Building for iOS (Release)...${NC}"
echo -e "${CYAN}This may take several minutes...${NC}"
echo ""

npm run build:ios

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ iOS Release Build Completed!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "${CYAN}📦 Build Location: $(pwd)/ios/build/${NC}"
else
    echo ""
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
    echo -e "${RED}   ❌ iOS Build Failed!${NC}"
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
        
        chmod +x "$IOS_SCRIPT"
        
        IOS_COMMAND="cd '$CURRENT_DIR/apps/mobile' && bash '$IOS_SCRIPT'"
        
        if open_terminal "iOS Release Build" "$IOS_COMMAND"; then
            echo -e "${GREEN}✅ iOS build terminal opened${NC}"
            echo ""
            echo -e "${CYAN}The iOS build is running in a separate terminal.${NC}"
            echo -e "${YELLOW}Check the terminal window for build progress and results.${NC}"
        else
            exit 1
        fi
        ;;
        
      both)
        echo -e "${CYAN}Opening terminals for Android and iOS release builds...${NC}"
        echo ""
        
        # Create Android build script
        ANDROID_SCRIPT_BOTH="$CURRENT_DIR/android_release_build.sh"
        cat > "$ANDROID_SCRIPT_BOTH" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Android Release Build${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Step 1: Cleaning build...${NC}"
./gradlew clean

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Clean completed${NC}"
else
    echo -e "${RED}❌ Clean failed!${NC}"
    echo ""
    echo "Press Enter to close..."
    read
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 2: Stopping Gradle daemon...${NC}"
./gradlew --stop
sleep 3

echo ""
echo -e "${YELLOW}Step 3: Building release APK...${NC}"
echo -e "${CYAN}This may take several minutes...${NC}"
echo ""

./gradlew assembleRelease

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ Android Release Build Completed!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
    if [ -f "$APK_PATH" ]; then
        APK_SIZE=$(du -h "$APK_PATH" | cut -f1)
        echo -e "${CYAN}📦 APK Location: $(pwd)/app/build/outputs/apk/release/${NC}"
        echo -e "${CYAN}📊 APK Size: ${APK_SIZE}${NC}"
    else
        echo -e "${RED}❌ APK file not found!${NC}"
    fi
else
    echo ""
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
    echo -e "${RED}   ❌ Android Build Failed!${NC}"
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
        
        chmod +x "$ANDROID_SCRIPT_BOTH"
        
        # Create iOS build script
        IOS_SCRIPT_BOTH="$CURRENT_DIR/ios_release_build.sh"
        cat > "$IOS_SCRIPT_BOTH" << 'BUILDEOF'
#!/bin/bash

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   iOS Release Build${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Building for iOS (Release)...${NC}"
echo -e "${CYAN}This may take several minutes...${NC}"
echo ""

npm run build:ios

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ iOS Release Build Completed!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "${CYAN}📦 Build Location: $(pwd)/ios/build/${NC}"
else
    echo ""
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
    echo -e "${RED}   ❌ iOS Build Failed!${NC}"
    echo -e "${RED}═══════════════════════════════════════════════════${NC}"
fi

echo ""
echo -e "${YELLOW}Press Enter to close this terminal...${NC}"
read
BUILDEOF
        
        chmod +x "$IOS_SCRIPT_BOTH"
        
        # Open Android terminal
        ANDROID_COMMAND_BOTH="cd '$CURRENT_DIR/apps/mobile/android' && bash '$ANDROID_SCRIPT_BOTH'"
        if open_terminal "Android Release Build" "$ANDROID_COMMAND_BOTH"; then
            echo -e "${GREEN}✅ Android build terminal opened${NC}"
        else
            exit 1
        fi
        
        sleep 2
        
        # Open iOS terminal
        IOS_COMMAND_BOTH="cd '$CURRENT_DIR/apps/mobile' && bash '$IOS_SCRIPT_BOTH'"
        if open_terminal "iOS Release Build" "$IOS_COMMAND_BOTH"; then
            echo -e "${GREEN}✅ iOS build terminal opened${NC}"
        else
            exit 1
        fi
        
        echo ""
        echo -e "${CYAN}Both Android and iOS builds are running in separate terminals.${NC}"
        echo -e "${YELLOW}Check the terminal windows for build progress and results.${NC}"
        ;;
    esac
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ Build processes started in separate terminals${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "${BLUE}Active Build Terminals:${NC}"
    echo -e "  📦 Web Build (Release)"
    echo -e "  🖥️  Desktop Build (Release)"
    
    if [ "$PLATFORM" = "android" ]; then
        echo -e "  📱 Android Build (Release)"
    elif [ "$PLATFORM" = "ios" ]; then
        echo -e "  📱 iOS Build (Release)"
    elif [ "$PLATFORM" = "both" ]; then
        echo -e "  📱 Android Build (Release)"
        echo -e "  📱 iOS Build (Release)"
    fi
    
    echo ""
    echo -e "${YELLOW}💡 Tips:${NC}"
    echo -e "  • Each build runs in its own isolated terminal"
    echo -e "  • Monitor progress in each terminal window"
    echo -e "  • Build outputs will be shown in the respective terminals"
    echo -e "  • This approach helps avoid resource conflicts"
    echo ""
    echo -e "${CYAN}All builds are now running independently!${NC}"
    echo -e "${GREEN}You can close this terminal - builds will continue.${NC}"
    echo ""
    
else
    # DEBUG MODE
    case $PLATFORM in
      android)
        echo -e "${CYAN}Opening terminals for Android development...${NC}"
        echo ""
        
        # Android App Runner
        ANDROID_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Android App Runner' && echo '' && npm run debug-android && exec bash"
        if open_terminal "Android App Runner" "$ANDROID_COMMAND"; then
            echo -e "${GREEN}✅ Android app terminal opened${NC}"
        fi
        ;;
        
      ios)
        echo -e "${CYAN}Opening terminals for iOS development...${NC}"
        echo ""
        
        # Terminal 1: Metro Bundler for iOS
        METRO_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Metro Bundler - iOS' && echo '' && npx react-native start"
        if open_terminal "Metro Bundler - iOS" "$METRO_COMMAND"; then
            echo -e "${GREEN}✅ Metro Bundler terminal opened${NC}"
        fi
        
        sleep 3
        
        # Terminal 2: iOS App Runner
        IOS_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'iOS App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 8 && echo 'Launching iOS simulator...' && npx react-native run-ios && echo '' && echo 'iOS app launched! This terminal will stay open for logs.' && exec bash"
        if open_terminal "iOS App Runner" "$IOS_COMMAND"; then
            echo -e "${GREEN}✅ iOS app terminal opened${NC}"
        fi
        ;;
        
      both)
        echo -e "${CYAN}Opening terminals for both Android and iOS development...${NC}"
        echo ""
        
        # Terminal 1: Metro Bundler (shared)
        METRO_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Metro Bundler - Android & iOS' && echo '' && npx react-native start"
        if open_terminal "Metro Bundler - Android & iOS" "$METRO_COMMAND"; then
            echo -e "${GREEN}✅ Metro Bundler terminal opened${NC}"
        fi
        
        sleep 3
        
        # Terminal 2: Android App Runner
        ANDROID_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'Android App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 8 && echo 'Checking Android devices...' && adb devices && echo '' && echo 'Launching Android app...' && npx react-native run-android && echo '' && echo 'Android app launched! This terminal will stay open for logs.' && exec bash"
        if open_terminal "Android App Runner" "$ANDROID_COMMAND"; then
            echo -e "${GREEN}✅ Android app terminal opened${NC}"
        fi
        
        sleep 2
        
        # Terminal 3: iOS App Runner
        IOS_COMMAND="cd '$CURRENT_DIR/apps/mobile' && echo 'iOS App Runner' && echo '' && echo 'Waiting for Metro to start...' && sleep 10 && echo 'Launching iOS simulator...' && npx react-native run-ios && echo '' && echo 'iOS app launched! This terminal will stay open for logs.' && exec bash"
        if open_terminal "iOS App Runner" "$IOS_COMMAND"; then
            echo -e "${GREEN}✅ iOS app terminal opened${NC}"
        fi
        ;;
    esac
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}   ✅ All terminals opened successfully!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "${BLUE}Running Services in Separate Terminals:${NC}"
    echo -e "  🌐 Terminal 1: Web Dev Server"
    echo -e "  🖥️  Terminal 2: Desktop Application"
    
    if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "both" ]; then
        echo -e "  📱 Terminal 3: Android App"
    fi
    
    if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "both" ]; then
        if [ "$PLATFORM" = "both" ]; then
            echo -e "  📱 Terminal 4: Metro Bundler"
            echo -e "  📱 Terminal 5: Android App"
            echo -e "  📱 Terminal 6: iOS App"
        else
            echo -e "  📱 Terminal 3: Metro Bundler (iOS)"
            echo -e "  📱 Terminal 4: iOS App"
        fi
    fi
    
    echo ""
    echo -e "${YELLOW}💡 Tips:${NC}"
    echo -e "  • Each platform runs in its own terminal window"
    echo -e "  • You can see logs in each respective terminal"
    echo -e "  • Close any terminal to stop that specific service"
    echo -e "  • Press 'r' in Metro terminal to reload apps"
    echo -e "  • Press 'd' in Metro terminal for developer menu"
    echo ""
    echo -e "${CYAN}All development servers are now running!${NC}"
    echo -e "${GREEN}You can close this terminal - all services will keep running.${NC}"
    echo ""
fi

exit 0