const parcelEvents = require('../events/parcelEvents');

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destinationCity=${destinationCity} email=${email}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`);
  } catch (error) {
    console.error('[NOTIFY] error', error.message);
  }
});

module.exports = parcelEvents;
