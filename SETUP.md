# Setup Instructions

## Prerequisites

Before you start, make sure you have:

1. **Node.js v18 or higher** installed
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **Homey CLI** installed globally
   ```bash
   npm install -g homey
   ```

3. **A Homey Pro** device (2023 model or later)
   - Connected to your network
   - Accessible from your development machine

4. **HomeWhiz Account**
   - Download the HomeWhiz mobile app
   - Create an account and register your appliances

## Installation Steps

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone https://github.com/kepeder/homey-app-homewhiz.git
cd homey-app-homewhiz

# Install Node.js dependencies
npm install
```

### 2. Login to Homey

```bash
# Login with your Athom account
homey login

# Select your Homey Pro device
homey select
```

### 3. Add App Images

Before running the app, you need to add images:

1. **App images** (in `assets/images/`):
   - `small.png` - 250x175px
   - `large.png` - 500x350px
   - `xlarge.png` - 1000x700px

2. **Driver images** (in `drivers/homewhiz-cloud/assets/images/`):
   - `small.png` - 75x75px
   - `large.png` - 500x500px
   - `xlarge.png` - 1000x1000px

You can use the HomeWhiz logo or generic appliance icons.

### 4. Run the App

```bash
# Run in development mode (with logs)
homey app run
```

This will:
- Build the app
- Install it on your Homey Pro
- Show real-time logs

Press `Ctrl+C` to stop and uninstall.

### 5. Add a Device

1. Open the Homey mobile app
2. Go to **Devices** > **Add Device**
3. Search for **HomeWhiz**
4. Select **HomeWhiz Device**
5. Enter your HomeWhiz credentials
6. Select the appliance you want to add
7. The device will be configured automatically

## Troubleshooting

### "Command not found: homey"

The Homey CLI is not installed or not in PATH.

```bash
npm install -g homey
```

### "No Homey found"

Your Homey Pro is not accessible:
- Make sure it's on the same network
- Check if it's online in the Homey app
- Try `homey select` to reselect your device

### "Login failed"

Invalid HomeWhiz credentials:
- Verify your email and password
- Make sure you can login in the mobile app
- Try resetting your password

### "Cannot find module 'aws-iot-device-sdk'"

Dependencies not installed:
```bash
npm install
```

### App crashes on startup

Check the logs for errors:
```bash
homey app run
```

Common issues:
- Missing images (add placeholder images)
- Syntax errors (check the code)
- Network issues (check internet connection)

## Next Steps

- Read [DEVELOPMENT.md](DEVELOPMENT.md) for development workflow
- Check [README.md](README.md) for feature documentation
- Report issues on GitHub

## Getting Help

- GitHub Issues: https://github.com/kepeder/homey-app-homewhiz/issues
- Homey Developer Docs: https://apps.developer.homey.app/
- Homey Community Forum: https://community.homey.app/

## License

GPL-3.0
