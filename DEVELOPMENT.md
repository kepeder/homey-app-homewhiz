# Development Guide

## Setup

1. Install Node.js v18 or higher
2. Install Homey CLI:
   ```bash
   npm install -g homey
   ```
3. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/kepeder/homey-app-homewhiz.git
   cd homey-app-homewhiz
   npm install
   ```

## Architecture

The app follows the Homey Apps SDK v3 architecture and is inspired by the Home Assistant HomeWhiz integration.

### Directory Structure

```
homey-app-homewhiz/
├── app.js                          # Main app entry point
├── app.json                        # App manifest
├── package.json                    # NPM dependencies
├── drivers/
│   └── homewhiz-cloud/            # Cloud driver
│       ├── driver.js              # Driver logic (pairing)
│       └── device.js              # Device logic
├── lib/
│   ├── homewhiz-api.js            # API client for HomeWhiz cloud
│   ├── homewhiz-cloud-coordinator.js  # AWS IoT MQTT coordinator
│   ├── appliance-controls.js     # Control abstraction layer
│   └── capability-mapper.js      # Maps controls to Homey capabilities
└── .homeycompose/
    └── capabilities/               # Custom capability definitions
```

### Key Components

#### 1. HomeWhiz API Client (`lib/homewhiz-api.js`)

Handles authentication and communication with HomeWhiz REST API:
- Login with username/password
- Fetch appliance list
- Get appliance configuration and localization
- AWS Signature V4 authentication

#### 2. Cloud Coordinator (`lib/homewhiz-cloud-coordinator.js`)

Manages AWS IoT MQTT connection:
- Connect to AWS IoT with temporary credentials
- Subscribe to device shadow topics
- Handle incoming updates (WFA byte arrays)
- Send commands to appliances
- Automatic credential refresh

#### 3. Appliance Control Parser (`lib/appliance-controls.js`)

Parses appliance configuration JSON into typed controls:
- **Control classes**: BooleanControl, EnumControl, NumericControl, TimeControl, etc.
- **Parser**: Generates controls from configuration
- **Value handling**: Read/write with proper conversions

#### 4. Capability Mapper (`lib/capability-mapper.js`)

Maps HomeWhiz controls to Homey capabilities:
- Standard capabilities (onoff, target_temperature, etc.)
- Custom capabilities (program, warnings, etc.)
- Automatic transformation of values

#### 5. Driver & Device

- **Driver**: Handles pairing flow and device discovery
- **Device**: Manages device lifecycle, capabilities, and communication

## Development Workflow

### Running the App

```bash
# Login to Homey account
homey login

# Select your Homey Pro
homey select

# Run the app (installs and shows logs)
homey app run
```

Press `Ctrl+C` to stop and uninstall.

### Installing Without Logs

```bash
homey app install
```

### Validating App

```bash
homey app validate
```

### Publishing

```bash
# Version bump and publish
homey app version patch
homey app publish
```

## Understanding the HomeWhiz Protocol

### WFA (WiFi Array)

The core data structure is a byte array called "WFA" (WiFi Array):
- Each parameter has a fixed index in the array
- Values at indices represent sensor readings or control states
- Commands specify an index and value to write

Example:
```
wfa[35] = 30  // Device state: RUNNING
wfa[36] = 5   // Program: Cottons
wfa[37] = 40  // Temperature: 40°C
wfa[44] = 2   // Remaining hours: 2
wfa[45] = 30  // Remaining minutes: 30
```

### Configuration Format

Each appliance model has a JSON configuration that defines:

```json
{
  "program": {
    "strKey": "WASHER_PROGRAM",
    "wifiArrayIndex": 36,
    "wfaWriteIndex": 36,
    "values": [
      {"strKey": "COTTONS", "wifiArrayValue": 5},
      {"strKey": "ECO_40_60", "wifiArrayValue": 28}
    ]
  },
  "deviceStates": {
    "wifiArrayReadIndex": 35,
    "wifiArrayWriteIndex": 34,
    "states": [
      {"strKey": "ON", "wifiArrayValue": 10},
      {"strKey": "RUNNING", "wifiArrayValue": 30}
    ]
  }
}
```

### MQTT Topics

**Subscribe (receive updates):**
- `$aws/things/{applianceId}/shadow/update/accepted`
- `$aws/things/{applianceId}/shadow/get/accepted`

**Publish (send commands):**
- `{applianceId}/command` - Send control command
- `$aws/things/{applianceId}/shadow/get` - Force state read

**Message format (command):**
```json
{
  "type": "write",
  "prm": "[36,5]"  // [index, value]
}
```

**Message format (update):**
```json
{
  "state": {
    "reported": {
      "wfa": [0, 0, 0, ...],
      "wfaStartOffset": 26,
      "wfaSize": 100
    }
  }
}
```

## Adding Support for New Appliance Types

The app automatically supports all appliance types defined in the HomeWhiz configuration. No code changes needed!

However, you may want to improve capability mappings in `capability-mapper.js` for specific appliance types.

## Testing

### Manual Testing

1. Add a test device in Homey
2. Monitor logs: `homey app run`
3. Test capabilities in Homey mobile app
4. Test Flow cards

### Debugging

Add logging:
```javascript
this.log('Debug message');
this.error('Error message');
```

View logs:
```bash
homey app run
```

## Common Issues

### AWS IoT Connection Failed

- Check credentials are valid
- Verify internet connection
- Ensure temporary credentials haven't expired (auto-refresh should handle this)

### Configuration Not Loading

- Verify appliance ID is correct
- Check API authentication
- Ensure appliance is registered in HomeWhiz app

### Capabilities Not Updating

- Verify MQTT connection is active
- Check WFA data is being received
- Ensure control indices match configuration

## Resources

- [Homey Apps SDK Documentation](https://apps.developer.homey.app/)
- [Home Assistant HomeWhiz Integration](https://github.com/home-assistant-HomeWhiz/home-assistant-HomeWhiz)
- [AWS IoT Device SDK](https://github.com/aws/aws-iot-device-sdk-js-v2)

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

GPL-3.0
