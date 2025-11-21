# Quick Start Guide

Get your HomeWhiz Homey Pro app running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js (need v18+)
node --version

# Check Homey CLI
homey --version
```

If missing:
```bash
# Install Homey CLI
npm install -g homey
```

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Login to Homey
homey login

# 3. Select your Homey Pro
homey select
```

## Before First Run

⚠️ **Important**: Add placeholder images or the app won't start!

Create simple placeholder images:
```bash
# App images (250x175, 500x350, 1000x700)
# Driver images (75x75, 500x500, 1000x1000)
```

Or use these commands to create minimal placeholders (requires ImageMagick):
```bash
# Install ImageMagick first: brew install imagemagick

# Create app images
convert -size 250x175 xc:blue assets/images/small.png
convert -size 500x350 xc:blue assets/images/large.png
convert -size 1000x700 xc:blue assets/images/xlarge.png

# Create driver images
convert -size 75x75 xc:blue drivers/homewhiz-cloud/assets/images/small.png
convert -size 500x500 xc:blue drivers/homewhiz-cloud/assets/images/large.png
convert -size 1000x1000 xc:blue drivers/homewhiz-cloud/assets/images/xlarge.png
```

## Run the App

```bash
# Run in development mode
homey app run
```

You should see:
```
✓ Validating app...
✓ Building app...
✓ Installing app on Homey...
✓ Running app...
✓ HomeWhiz app has been initialized
```

Press `Ctrl+C` to stop.

## Add Your First Device

1. Open Homey mobile app
2. **Devices** → **+** → Search "HomeWhiz"
3. Select **HomeWhiz Device**
4. Enter your HomeWhiz credentials (from mobile app)
5. Select your appliance
6. Done! 🎉

## What's Next?

- Read [README.md](README.md) for features
- Check [DEVELOPMENT.md](DEVELOPMENT.md) for development workflow
- See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for architecture details
- Report issues on GitHub

## Common Issues

### "Cannot find module 'homey'"
```bash
npm install
```

### "No Homey found"
```bash
homey select
```

### "Missing images"
Add placeholder images (see above)

### "Login failed"
Check your HomeWhiz credentials in the mobile app

## File Structure Overview

```
homey-app-homewhiz/
├── app.js                    # Main app
├── app.json                  # Manifest
├── package.json              # Dependencies
├── drivers/
│   └── homewhiz-cloud/      # Cloud driver
│       ├── driver.js        # Pairing
│       └── device.js        # Device logic
└── lib/
    ├── homewhiz-api.js      # API client
    ├── homewhiz-cloud-coordinator.js  # MQTT
    ├── appliance-controls.js          # Parser
    └── capability-mapper.js           # Mapper
```

## Testing Checklist

- [ ] App installs without errors
- [ ] Can pair device with credentials
- [ ] Device shows in Homey app
- [ ] Device status updates
- [ ] Can control device (on/off)
- [ ] Flow cards work

## Resources

- [Homey Developer Docs](https://apps.developer.homey.app/)
- [Home Assistant HomeWhiz](https://github.com/home-assistant-HomeWhiz/home-assistant-HomeWhiz)
- [Node.js](https://nodejs.org/)

## Need Help?

1. Check the logs: `homey app run`
2. Read the docs in this repository
3. Create an issue on GitHub

---

**Happy coding! 🚀**
