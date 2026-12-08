const EventEmitter = require('events');

class ParcelEmitter extends EventEmitter {}

module.exports = new ParcelEmitter();
