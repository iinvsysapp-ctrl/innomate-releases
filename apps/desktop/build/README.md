# Build Resources

This folder contains the build resources for the Electron desktop application.

## Required Icons

For production builds, you need to add the following icons:

- **icon.ico** - Windows icon (256x256 recommended)
- **icon.icns** - macOS icon
- **icon.png** - Linux icon (512x512 recommended)

## Generating Icons

You can use online tools or the `electron-icon-builder` package to generate icons from a single source image:

```bash
npm install -g electron-icon-builder
electron-icon-builder --input=./source-icon.png --output=./build
```
