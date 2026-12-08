const express = require('express');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({ success: false, message: 'originHubId is required' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist' });
    }
    if (!hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    }

    let charge = 50 + 20 * weightKg;
    if (serviceType === 'express') charge *= 1.5;
    charge = Math.round(charge);

    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked'
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown@example.com'
    });

    res.status(201).json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, parcels });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not own this parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    res.status(200).json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const currentIndex = FLOW.indexOf(parcel.status);
    const requestedIndex = FLOW.indexOf(req.body.status);

    if (currentIndex === -1 || requestedIndex === -1 || requestedIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Invalid or skipped status transition' });
    }

    parcel.status = req.body.status;
    await parcel.save();
    res.status(200).json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
