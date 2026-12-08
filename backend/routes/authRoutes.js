const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || typeof name !== 'string' || !email || typeof email !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'name, email and password are required' });
    }

    const hash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      name,
      email: email.toLowerCase(),
      password: hash,
      phone,
      role: 'customer'
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
