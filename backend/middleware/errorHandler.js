module.exports = (err, req, res, next) => {
  if (err && err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((item) => item.message).join(', ');
    return res.status(400).json({ success: false, message: message || 'Validation failed' });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value; record already exists' });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ObjectId' });
  }

  return res.status(500).json({ success: false, message: 'Internal server error' });
};
