'use strict';

const Homey = require('homey');
const HomeWhizCloudCoordinator = require('../../lib/homewhiz-cloud-coordinator');
const HomeWhizAPI = require('../../lib/homewhiz-api');
const { ApplianceControlParser } = require('../../lib/appliance-controls');
const CapabilityMapper = require('../../lib/capability-mapper');

class HomeWhizCloudDevice extends Homey.Device {

  /**
   * onInit is called when the device is initialized.
   */
  async onInit() {
    this.log('HomeWhiz Cloud Device has been initialized');

    const store = this.getStore();
    this.applianceId = store.applianceId;
    this.applianceType = store.applianceType;

    try {
      // Initialize API and get configuration
      await this._initializeDevice();

      // Setup cloud coordinator
      await this._setupCoordinator();

      // Register capability listeners
      this._registerCapabilityListeners();

    } catch (error) {
      this.error('Error initializing device:', error);
      this.setUnavailable(error.message).catch(this.error);
    }
  }

  /**
   * Initialize device by fetching configuration from API
   */
  async _initializeDevice() {
    const store = this.getStore();

    // Get credentials from app settings
    const username = this.homey.settings.get('username');
    const password = this.homey.settings.get('password');

    if (!username || !password) {
      throw new Error('HomeWhiz account credentials not configured. Please set them in the app settings.');
    }

    // Create API instance and login
    this.api = new HomeWhizAPI();
    await this.api.login(username, password);

    // Get appliance configuration and localization
    const contents = await this.api.getApplianceContents(this.applianceId, 'en');
    this.config = contents.config;
    this.localization = contents.localization;

    if (!this.config) {
      throw new Error('Failed to load appliance configuration');
    }

    this.log('Configuration loaded successfully');

    // Parse configuration and setup capabilities
    await this._setupCapabilities();
  }

  /**
   * Setup capabilities based on appliance configuration
   */
  async _setupCapabilities() {
    // Parse configuration into controls
    this.controls = ApplianceControlParser.parse(this.config);
    this.log(`Parsed ${this.controls.length} controls from configuration`);

    // Map controls to Homey capabilities
    this.capabilityMapping = CapabilityMapper.mapCapabilities(this.controls, this.applianceType);
    this.log(`Mapped ${Object.keys(this.capabilityMapping).length} capabilities`);

    // Get standard capabilities
    const standardCapabilities = CapabilityMapper.getStandardCapabilities(this.capabilityMapping);

    // Add standard capabilities
    for (const capability of standardCapabilities) {
      if (!this.hasCapability(capability)) {
        await this.addCapability(capability).catch(err => {
          this.error(`Failed to add capability ${capability}:`, err);
        });
      }
    }

    // Note: Custom capabilities need to be registered in app.json
    // For now, we'll just log them
    const customCapabilities = CapabilityMapper.getCustomCapabilities(this.capabilityMapping);
    this.log('Custom capabilities needed:', Object.keys(customCapabilities));

    // Set initial values
    this.setCapabilityValue('onoff', false).catch(this.error);
  }

  /**
   * Setup cloud coordinator for MQTT communication
   */
  async _setupCoordinator() {
    // Get credentials from app settings
    const username = this.homey.settings.get('username');
    const password = this.homey.settings.get('password');

    if (!username || !password) {
      throw new Error('HomeWhiz account credentials not configured. Please set them in the app settings.');
    }

    this.coordinator = new HomeWhizCloudCoordinator(
      this.applianceId,
      username,
      password,
      this.log.bind(this),
      this.error.bind(this)
    );

    // Set update callback
    this.coordinator.on('update', (data) => {
      this._handleUpdate(data);
    });

    this.coordinator.on('connected', () => {
      this.log('Connected to cloud');
      this.setAvailable().catch(this.error);
    });

    this.coordinator.on('disconnected', () => {
      this.log('Disconnected from cloud');
      this.setUnavailable('Disconnected from cloud').catch(this.error);
    });

    // Connect to cloud
    await this.coordinator.connect();
  }

  /**
   * Handle data updates from cloud
   */
  _handleUpdate(data) {
    this.log('Received update:', data);

    // Parse WFA (WiFi Array) data
    if (data.wfa && this.config) {
      this._parseWfaData(data.wfa, data.wfaStartOffset || 26);
    }
  }

  /**
   * Parse WFA byte array data
   */
  _parseWfaData(wfa, offset) {
    // Add offset padding
    const paddedWfa = new Array(offset).fill(0).concat(wfa);

    // Store current WFA for controls to read
    this.currentWfa = paddedWfa;

    // Update all capability values from controls
    Object.keys(this.capabilityMapping).forEach(capabilityId => {
      try {
        const mapping = this.capabilityMapping[capabilityId];
        const control = mapping.control;

        // Read value from control
        let value = control.read(paddedWfa);

        // Apply transformation if provided
        if (mapping.getValue) {
          value = mapping.getValue(value);
        }

        // Update capability value if changed
        if (this.hasCapability(capabilityId)) {
          const currentValue = this.getCapabilityValue(capabilityId);
          if (currentValue !== value) {
            this.setCapabilityValue(capabilityId, value).catch(err => {
              this.error(`Failed to set capability ${capabilityId}:`, err);
            });
          }
        }
      } catch (error) {
        this.error(`Error parsing capability ${capabilityId}:`, error);
      }
    });
  }

  /**
   * Register capability listeners
   */
  _registerCapabilityListeners() {
    // Register listeners for all writable capabilities
    Object.keys(this.capabilityMapping).forEach(capabilityId => {
      const mapping = this.capabilityMapping[capabilityId];
      const control = mapping.control;

      if (control.isWritable && this.hasCapability(capabilityId)) {
        this.registerCapabilityListener(capabilityId, async (value) => {
          try {
            // Apply transformation if provided
            if (mapping.setValue) {
              value = mapping.setValue(value);
            }

            // Write value using control
            const command = control.write(value);

            // Send command to device
            await this.coordinator.sendCommand(command.index, command.value);

            this.log(`Capability ${capabilityId} set to ${value}`);
          } catch (error) {
            this.error(`Failed to set capability ${capabilityId}:`, error);
            throw error;
          }
        });
      }
    });
  }

  /**
   * Set device state (on/off)
   */
  async _setDeviceState(on) {
    if (!this.config || !this.config.deviceStates) {
      throw new Error('Device configuration not loaded');
    }

    const writeIndex = this.config.deviceStates.wifiArrayWriteIndex;

    // Find target state
    const targetState = this.config.deviceStates.states.find(s => {
      if (on) {
        return s.strKey === 'ON' || s.strKey === 'DEVICE_STATE_ON';
      } else {
        return s.strKey === 'OFF' || s.strKey === 'DEVICE_STATE_OFF';
      }
    });

    if (!targetState) {
      throw new Error('Target state not found');
    }

    // Send command
    await this.coordinator.sendCommand(writeIndex, targetState.wifiArrayValue);

    this.log(`Device state set to ${on ? 'ON' : 'OFF'}`);
  }

  /**
   * Start program
   */
  async startProgram() {
    return this._setDeviceState(true);
  }

  /**
   * Stop program
   */
  async stopProgram() {
    return this._setDeviceState(false);
  }

  /**
   * onAdded is called when the user adds the device
   */
  async onAdded() {
    this.log('Device has been added');
  }

  /**
   * onSettings is called when the user updates the device's settings.
   */
  async onSettings({ oldSettings, newSettings, changedKeys }) {
    this.log('Settings were changed');
  }

  /**
   * onRenamed is called when the user updates the device's name.
   */
  async onRenamed(name) {
    this.log('Device was renamed to', name);
  }

  /**
   * onDeleted is called when the user deleted the device.
   */
  async onDeleted() {
    this.log('Device has been deleted');

    // Disconnect coordinator
    if (this.coordinator) {
      await this.coordinator.disconnect();
    }
  }

}

module.exports = HomeWhizCloudDevice;
