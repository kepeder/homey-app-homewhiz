# HomeWhiz for Homey Pro

Control your Beko, Grundig, and Arcelik smart appliances with Homey Pro.

## Features

- **Cloud Connectivity**: Connect your HomeWhiz-enabled appliances via the cloud
- **Multiple Appliance Types**: Supports washing machines, dryers, dishwashers, air conditioners, ovens, and more
- **Full Control**: Monitor status, control programs, adjust settings, and receive warnings
- **Dynamic Configuration**: Automatically adapts to your specific appliance model
- **Flow Integration**: Use Flow cards to automate your appliances

## Supported Appliances

- Washing Machines
- Dryers
- Washer-Dryer Combos
- Dishwashers
- Air Conditioners
- Ovens
- Refrigerators
- And more...

## Supported Brands

- Beko
- Grundig
- Arcelik
- Blomberg
- Elektrabregenz
- Arctic
- Defy
- Altus
- Dawlance
- Voltas Beko
- Singer
- Leisure
- Flavel
- Belling
- Smeg
- Asco
- Arstil
- Zanussi

## Installation

1. Install the HomeWhiz app from the Homey App Store
2. Add a new device and select "HomeWhiz Device"
3. Enter your HomeWhiz account credentials (the same you use in the mobile app)
4. Select the appliance you want to add
5. The device will be configured automatically based on your appliance model

## Requirements

- Homey Pro (2023 model or later)
- HomeWhiz-enabled appliance
- HomeWhiz account (create one in the mobile app)
- Internet connection for cloud communication

## Usage

### Capabilities

Each appliance will have different capabilities depending on its type and model:

- **On/Off**: Turn the appliance on or off
- **Program**: Select the washing/drying/dishwashing program
- **Temperature**: Adjust temperature settings
- **Spin Speed**: Control spin speed (washing machines)
- **Time Remaining**: See how much time is left
- **Warnings**: Get notified about issues (door open, no water, etc.)
- And many more device-specific controls...

### Flow Cards

#### Triggers
- **Program started**: When a program starts
- **Program finished**: When a program finishes
- **Warning triggered**: When a warning occurs

#### Conditions
- **Is running**: Check if the appliance is currently running

#### Actions
- **Start program**: Start the appliance
- **Stop program**: Stop the appliance

## How It Works

This app connects to your HomeWhiz appliances through the HomeWhiz cloud service using AWS IoT MQTT. The implementation is based on the [Home Assistant HomeWhiz integration](https://github.com/home-assistant-HomeWhiz/home-assistant-HomeWhiz).

The app:
1. Authenticates with your HomeWhiz account
2. Fetches the configuration for your specific appliance model
3. Dynamically creates capabilities based on the appliance features
4. Maintains a real-time connection to receive updates and send commands

## Troubleshooting

### Device shows as unavailable
- Check your internet connection
- Verify your HomeWhiz credentials are correct
- Try removing and re-adding the device

### Commands not working
- Make sure your appliance is powered on
- Some commands only work when the appliance is in certain states
- Check if remote control is enabled on the appliance

### Missing features
- Not all appliance features may be supported
- Some features depend on your specific appliance model
- Check the device capabilities in the Homey app

## Privacy & Security

- Your HomeWhiz credentials are stored securely on your Homey Pro
- Communication with appliances goes through HomeWhiz cloud servers
- No data is sent to third parties
- The app only accesses your registered appliances

## Support

For issues, feature requests, or questions:
- GitHub: https://github.com/kepeder/homey-app-homewhiz
- Homey Community: [Forum link]

## Credits

This app is based on the excellent [Home Assistant HomeWhiz integration](https://github.com/home-assistant-HomeWhiz/home-assistant-HomeWhiz) by the Home Assistant community.

## License

GPL-3.0

## Changelog

### v1.0.0 - Initial Release
- Cloud connectivity for HomeWhiz appliances
- Support for multiple appliance types
- Dynamic capability mapping
- Flow card integration
- Multi-language support
