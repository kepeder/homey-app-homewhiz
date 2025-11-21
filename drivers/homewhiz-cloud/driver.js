'use strict';

const Homey = require('homey');
const HomeWhizAPI = require('../../lib/homewhiz-api');

class HomeWhizCloudDriver extends Homey.Driver {

  /**
   * onInit is called when the driver is initialized.
   */
  async onInit() {
    this.log('HomeWhiz Cloud Driver has been initialized');
  }

  /**
   * onPairListDevices is called when a user is adding a device
   * and the 'list_devices' view is called.
   */
  async onPairListDevices() {
    this.log('Listing devices for pairing');

    // Get credentials from app settings
    const username = this.homey.settings.get('username');
    const password = this.homey.settings.get('password');

    if (!username || !password) {
      throw new Error('Please configure your HomeWhiz account credentials in the app settings first.');
    }

    try {
      // Create API instance and login
      const api = new HomeWhizAPI();
      await api.login(username, password);

      // Get all appliances from the user's account
      const appliances = await api.getAllAppliances();

      this.log(`Found ${appliances.length} appliances`);

      // Map appliances to Homey device format
      const devices = appliances.map(appliance => {
        const brandName = this._getBrandName(appliance.brand);
        const applianceType = this._getApplianceType(appliance.applianceType);

        return {
          name: appliance.name || `${brandName} ${applianceType}`,
          data: {
            id: appliance.applianceId,
          },
          store: {
            applianceId: appliance.applianceId,
            brand: appliance.brand,
            model: appliance.model,
            applianceType: appliance.applianceType,
          },
        };
      });

      return devices;
    } catch (error) {
      this.error('Error listing devices:', error);
      throw new Error(`Failed to get appliances: ${error.message}`);
    }
  }

  /**
   * Get brand name from brand code
   */
  _getBrandName(brandCode) {
    const brands = {
      1: 'Arcelik',
      2: 'Grundig',
      3: 'Beko',
      4: 'Blomberg',
      5: 'Elektrabregenz',
      6: 'Arctic',
      7: 'Defy',
      8: 'Altus',
      9: 'Dawlance',
      10: 'Voltas Beko',
      11: 'Singer',
      12: 'Leisure',
      13: 'Flavel',
      14: 'Belling',
      15: 'Smeg',
      16: 'Asco',
      17: 'Arstil',
      18: 'Zanussi',
    };
    return brands[brandCode] || 'Unknown';
  }

  /**
   * Get appliance type name from type code
   */
  _getApplianceType(typeCode) {
    const types = {
      1: 'Washing Machine',
      2: 'Refrigerator',
      3: 'Dishwasher',
      4: 'Oven',
      5: 'Dryer',
      6: 'Herb Garden',
      7: 'Hob',
      8: 'Hood',
      9: 'Air Conditioner',
      10: 'Cooker',
      11: 'Tumble Dryer',
      12: 'Wine Cooler',
      13: 'Coffee Machine',
      14: 'Vacuum Cleaner',
      15: 'Washer Dryer',
      20: 'Cooker Hood',
      30: 'Washer Dryer Combo',
    };
    return types[typeCode] || 'Appliance';
  }

}

module.exports = HomeWhizCloudDriver;
