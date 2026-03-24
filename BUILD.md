# Build Instructions - Pharmacy POS

## Prerequisites

Before building the application, ensure you have the following installed:

- Node.js (v16 or higher)
- npm or yarn
- Git

## Development Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd pharmacy-pos
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

## Build Process

### Step 1: Build Renderer (React App)
```bash
npm run build:renderer
```
This builds the React frontend for production.

### Step 2: Build Main (Electron)
```bash
npm run build:main
```
This builds the Electron main process.

### Step 3: Full Build
```bash
npm run build
```
This runs both renderer and main builds.

## Distribution

### Windows Installer (.exe)
```bash
npm run dist:win
```
Creates a Windows installer with NSIS.

### Portable Version
```bash
npm run dist:portable
```
Creates a portable Windows executable.

### All Platforms
```bash
npm run dist
```
Builds for all configured platforms.

## Build Outputs

Built files are located in:
- `dist/` - Final distributables
- `dist-electron/` - Electron main process build
- `dist/` - React frontend build

## Installer Features

The Windows installer includes:
- Main application files
- Database initialization
- Desktop and Start Menu shortcuts
- Uninstaller
- Registry entries for proper uninstallation

## Troubleshooting

### Common Build Issues

1. **SQLite Build Errors**
   - Ensure you have the required build tools for your platform
   - On Windows: Install Visual Studio Build Tools
   - On macOS: Install Xcode Command Line Tools

2. **Memory Issues**
   - Increase Node.js memory limit: `NODE_OPTIONS="--max-old-space-size=4096" npm run build`

3. **Permission Errors**
   - Run command prompt as administrator
   - Ensure write permissions to the project directory

### Testing the Build

1. Run the installer and verify installation
2. Test all major features:
   - Product management
   - Sales/POS functionality
   - Reports generation
   - Invoice printing
3. Verify database operations
4. Test uninstallation process

## Deployment

For deployment to end users:

1. Use the built installer from the `dist/` directory
2. Test on clean Windows machines
3. Ensure proper backup procedures are documented
4. Provide user training materials

## Version Management

Update version in `package.json` before building:
```json
{
  "version": "1.0.1"
}
```

The build process automatically incorporates the version into:
- Installer filename
- Application metadata
- About dialog information

## Support

For build-related issues:
1. Check the troubleshooting section above
2. Review the build logs for specific error messages
3. Ensure all prerequisites are met
4. Test with a clean clone of the repository
