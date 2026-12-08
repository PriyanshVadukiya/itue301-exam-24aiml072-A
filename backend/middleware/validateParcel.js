module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }

  const weight = Number(weightKg);
  if (weightKg === '' || weightKg === null || weightKg === undefined || !Number.isFinite(weight) || weight < 0.1 || weight > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be a valid number between 0.1 and 30' });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  req.body.weightKg = weight;
  next();
};
