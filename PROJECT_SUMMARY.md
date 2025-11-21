# HomeWhiz Homey Pro App - Project Summary

## Overview

This is a complete Homey Pro application for controlling Beko, Grundig, and Arcelik smart appliances via the HomeWhiz cloud service. The implementation is based on the Home Assistant HomeWhiz integration and provides cloud connectivity (Bluetooth support was intentionally excluded).

## Project Status

✅ **Complete and Ready for Testing**

All core components have been implemented:
- API client for HomeWhiz cloud authentication
- AWS IoT MQTT coordinator for real-time communication
- Appliance configuration parser and control abstraction layer
- Capability mapper for dynamic feature discovery
- Cloud driver with pairing flow
- Flow cards for automation
- Documentation

## Architecture

### Technology Stack

- **Platform**: Homey Pro (SDK v3)
- **Runtime**: Node.js
- **Communication**: AWS IoT MQTT over WebSockets
- **Authentication**: AWS Signature V4
- **Protocol**: HomeWhiz WFA (WiFi Array) byte array format

### Key Components

```
┌─────────────────────────────────────────────────────────┐
│                      Homey Pro                          │
│                                                         │
│  ┌────────────┐    ┌──────────────────────────────┐   │
│  │  App.js    │───▶│  HomeWhiz Cloud Driver       │   │
│  └────────────┘    │                              │   │
│                    │  ┌────────────────────────┐  │   │
│                    │  │  Device                │  │   │
│                    │  │  ┌──────────────────┐  │  │   │
│                    │  │  │ Capability       │  │  │   │
│                    │  │  │ Mapper           │  │  │   │
│                    │  │  └──────────────────┘  │  │   │
│                    │  │  ┌──────────────────┐  │  │   │
│                    │  │  │ Control Parser   │  │  │   │
│                    │  │  └──────────────────┘  │  │   │
│                    │  └────────────────────────┘  │   │
│                    └──────────────────────────────┘   │
│                                 │                      │
│                    ┌────────────▼───────────────┐     │
│                    │  Cloud Coordinator         │     │
│                    │  (AWS IoT MQTT)            │     │
│                    └────────────┬───────────────┘     │
│                                 │                      │
│                    ┌────────────▼───────────────┐     │
│                    │  HomeWhiz API Client       │     │
│                    └────────────┬───────────────┘     │
└─────────────────────────────────┼───────────────────────┘
                                  │
                    ┌─────────────▼──────────────┐
                    │  HomeWhiz Cloud Services   │
                    │  - AWS IoT Core            │
                    │  - REST API                │
                    │  - S3 (Configurations)     │
                    └────────────────────────────┘
```

## File Structure

```
homey-app-homewhiz/
├── app.js                                  # Main app entry point
├── app.json                                # App manifest
├── package.json                            # NPM dependencies
├── README.md                               # User documentation
├── DEVELOPMENT.md                          # Developer guide
├── SETUP.md                                # Installation instructions
├── PROJECT_SUMMARY.md                      # This file
├── .gitignore                              # Git ignore rules
│
├── drivers/
│   └── homewhiz-cloud/                    # Cloud driver
│       ├── driver.js                      # Pairing flow and device discovery
│       ├── device.js                      # Device lifecycle and capabilities
│       └── assets/images/                 # Driver icons (need to be added)
│           └── .placeholder
│
├── lib/
│   ├── homewhiz-api.js                    # REST API client
│   ├── homewhiz-cloud-coordinator.js      # MQTT coordinator
│   ├── appliance-controls.js              # Control abstraction layer
│   └── capability-mapper.js               # Capability mapping logic
│
├── .homeycompose/
│   └── capabilities/                       # Custom capability definitions
│       ├── program.json
│       └── sub_state.json
│
├── locales/
│   ├── en.json                            # English translations
│   └── nl.json                            # Dutch translations
│
└── assets/
    └── images/                             # App images (need to be added)
        └── .placeholder
```

## Implementation Details

### 1. HomeWhiz API Client (`lib/homewhiz-api.js`)

**Purpose**: Authenticate with HomeWhiz and fetch appliance configurations

**Key Features**:
- AWS Signature V4 authentication
- Login with username/password
- Fetch user's appliances from all homes
- Download appliance configuration from S3
- Download localization strings
- Credential expiration checking

**API Endpoints**:
- `POST /auth/login` - Authentication
- `GET /my-homes` - List user's homes
- `GET /my-homes/{homeId}` - Get appliances in home
- `GET /procam/contents` - Get configuration metadata
- `GET https://s3-eu-west-1.amazonaws.com/...` - Download configs

### 2. Cloud Coordinator (`lib/homewhiz-cloud-coordinator.js`)

**Purpose**: Maintain MQTT connection to AWS IoT and sync data

**Key Features**:
- AWS IoT MQTT over WebSockets
- Automatic reconnection
- Credential refresh (credentials expire after ~1 hour)
- Subscribe to device shadow updates
- Send commands to appliances
- Periodic polling (60 seconds)
- Support for Tuya devices (different topic structure)

**MQTT Topics**:
- Subscribe: `$aws/things/{applianceId}/shadow/update/accepted`
- Subscribe: `$aws/things/{applianceId}/shadow/get/accepted`
- Publish: `{applianceId}/command` (or `/tuyacommand` for Tuya)
- Publish: `$aws/things/{applianceId}/shadow/get` (force read)

### 3. Control Parser (`lib/appliance-controls.js`)

**Purpose**: Parse appliance configuration into typed controls

**Control Types**:
- `BooleanControl` - On/off switches
- `BitmaskBooleanControl` - Bit flags (warnings)
- `EnumControl` - Dropdown selections (programs, states)
- `NumericControl` - Numeric values with bounds (temperature, spin speed)
- `TimeControl` - Time values (hours + minutes)

**Parsing Logic**:
- Program → EnumControl (main mode selector)
- SubPrograms → Various controls (temp, spin, options)
- DeviceStates → EnumControl (on/off/running/paused)
- DeviceSubStates → EnumControl (washing/rinsing/spinning)
- ProgressVariables → TimeControls (remaining, delay, duration)
- Warnings → BitmaskBooleanControls (door open, no water, etc.)
- Settings → Various controls
- Monitorings → Read-only controls

### 4. Capability Mapper (`lib/capability-mapper.js`)

**Purpose**: Map HomeWhiz controls to Homey capabilities

**Mapping Strategy**:
- `device_state` → `onoff` capability
- `time_remaining` → Custom time capability
- Warnings → `alarm_*` capabilities
- Temperature (AC) → `target_temperature`
- Program → Custom `program` capability
- Boolean controls → Custom boolean capabilities
- Enum controls → Custom enum capabilities
- Numeric controls → Custom number capabilities

**Smart Detection**:
- Automatically converts 2-option enums ending with `_off/_on` to booleans
- Detects appliance type for specific mappings (e.g., AC temperature)
- Generates friendly names from control keys

### 5. Driver (`drivers/homewhiz-cloud/driver.js`)

**Purpose**: Handle device pairing

**Pairing Flow**:
1. User enters HomeWhiz credentials
2. Login and fetch appliances
3. User selects appliance from list
4. Create device with stored credentials

**Brand Support**: 18 brands (Beko, Grundig, Arcelik, Blomberg, etc.)
**Appliance Types**: 30+ types (washer, dryer, dishwasher, AC, oven, etc.)

### 6. Device (`drivers/homewhiz-cloud/device.js`)

**Purpose**: Manage device lifecycle and capabilities

**Initialization Flow**:
1. Login to HomeWhiz API
2. Fetch appliance configuration
3. Parse configuration into controls
4. Map controls to capabilities
5. Add capabilities to device
6. Setup MQTT coordinator
7. Register capability listeners
8. Connect to cloud

**Update Flow**:
1. Receive WFA byte array from MQTT
2. Pad array with offset
3. Read all controls from array
4. Update capability values

**Command Flow**:
1. User changes capability
2. Find mapped control
3. Encode value using control
4. Send command via MQTT coordinator

## Dependencies

### Runtime Dependencies
- `homey` (^3.0.0) - Homey Apps SDK
- `aws-iot-device-sdk` (^2.2.13) - AWS IoT MQTT client
- `node-fetch` (^2.7.0) - HTTP client for REST API

### Dev Dependencies
- `eslint` (^8.0.0) - Code linting

## Configuration Format

Appliances are configured via JSON files downloaded from HomeWhiz S3:

```json
{
  "program": {
    "strKey": "WASHER_PROGRAM",
    "wifiArrayIndex": 36,
    "wfaWriteIndex": 36,
    "values": [...]
  },
  "subPrograms": [...],
  "deviceStates": {...},
  "deviceSubStates": {...},
  "progressVariables": {...},
  "deviceWarnings": {...},
  "settings": [...],
  "monitorings": [...]
}
```

## WFA Protocol

The core communication uses WFA (WiFi Array) - a byte array where:
- Each parameter has a fixed index
- Values are 0-255 (with special handling for 128+)
- Commands specify `[index, value]`
- Updates contain full array

Example washer WFA:
```
Index 32: Remote control enabled
Index 34: Device state (write)
Index 35: Device state (read)
Index 36: Program
Index 37: Temperature
Index 38: Spin speed
Index 44-45: Duration (hours, minutes)
Index 46-47: Remaining (hours, minutes)
```

## Flow Cards

### Triggers
- `program_started` - When a program starts running
- `program_finished` - When a program completes
- `device_warning` - When a warning is triggered

### Conditions
- `is_running` - Check if appliance is running

### Actions
- `start_program` - Turn appliance on
- `stop_program` - Turn appliance off

## Supported Appliances

- Washing Machines (type 1)
- Refrigerators (type 2)
- Dishwashers (type 3)
- Ovens (type 4)
- Dryers (type 5)
- Herb Gardens (type 6)
- Hobs (type 7)
- Hoods (type 8)
- Air Conditioners (type 9)
- Cookers (type 10)
- Tumble Dryers (type 11)
- Wine Coolers (type 12)
- Coffee Machines (type 13)
- Vacuum Cleaners (type 14)
- Washer Dryers (type 15)
- Cooker Hoods (type 20)
- Washer Dryer Combos (type 30)

## Testing Checklist

### Before First Run
- [ ] Add app images (250x175, 500x350, 1000x700)
- [ ] Add driver images (75x75, 500x500, 1000x1000)
- [ ] Run `npm install`
- [ ] Validate with `homey app validate`

### Pairing Tests
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail gracefully)
- [ ] Appliance list displays correctly
- [ ] Device pairing completes successfully
- [ ] Device shows as available after pairing

### Capability Tests
- [ ] Device state updates when appliance changes
- [ ] On/off capability works
- [ ] Program selection works (if applicable)
- [ ] Temperature control works (for AC)
- [ ] Time remaining updates correctly
- [ ] Warnings appear correctly

### Connection Tests
- [ ] Device reconnects after internet loss
- [ ] Credentials refresh automatically
- [ ] Polling works correctly
- [ ] Commands are sent successfully
- [ ] Updates are received in real-time

### Flow Tests
- [ ] Program started trigger fires
- [ ] Program finished trigger fires
- [ ] Is running condition works
- [ ] Start/stop actions work

## Known Limitations

1. **Bluetooth Not Supported**: Only cloud connectivity is implemented (as requested)
2. **Custom Capabilities**: Many capabilities are custom and need to be defined in app.json
3. **Images Required**: Placeholder images need to be replaced with actual graphics
4. **No Offline Mode**: Requires constant internet connection
5. **English/Dutch Only**: Only two languages implemented (easily extensible)

## Next Steps for Development

### Immediate
1. Add actual app and driver images
2. Test with real HomeWhiz appliances
3. Refine capability mappings based on testing
4. Add more Flow cards as needed

### Future Enhancements
1. Add more language translations
2. Implement advanced Flow cards (e.g., "Set program to X")
3. Add device settings (polling interval, etc.)
4. Support for program-specific options
5. Better error handling and user feedback
6. Energy monitoring capabilities
7. Statistics and usage tracking

## Security Considerations

- User credentials stored securely in device store
- Communication over HTTPS and secure WebSocket (wss://)
- AWS temporary credentials with automatic rotation
- No data sent to third parties
- All communication through official HomeWhiz services

## Credits

This implementation is based on the excellent work by the Home Assistant community:
- [Home Assistant HomeWhiz Integration](https://github.com/home-assistant-HomeWhiz/home-assistant-HomeWhiz)

## License

GPL-3.0 - Same as the original Home Assistant integration

## Support

- GitHub: https://github.com/kepeder/homey-app-homewhiz
- Issues: https://github.com/kepeder/homey-app-homewhiz/issues
- Homey Community: [To be created]

---

**Built with ❤️ for Homey Pro**
