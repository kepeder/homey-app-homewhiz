'use strict';

const Homey = require('homey');

class HomeWhizApp extends Homey.App {

  /**
   * onInit is called when the app is initialized.
   */
  async onInit() {
    this.log('HomeWhiz app has been initialized');

    // Register flow cards
    await this._registerFlowCards();
  }

  async _registerFlowCards() {
    // Register condition flow cards
    this.homey.flow.getConditionCard('is_running')
      .registerRunListener(async (args) => {
        return args.device.getCapabilityValue('onoff') === true;
      });

    // Register action flow cards
    this.homey.flow.getActionCard('start_program')
      .registerRunListener(async (args) => {
        await args.device.startProgram();
      });

    this.homey.flow.getActionCard('stop_program')
      .registerRunListener(async (args) => {
        await args.device.stopProgram();
      });
  }

}

module.exports = HomeWhizApp;
