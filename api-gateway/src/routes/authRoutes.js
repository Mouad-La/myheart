const express = require('express');
const bcrypt = require('bcryptjs');
const { findByUsername } = require('../config/users');
const { generateToken } = require('../middlewares/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      status: 400,
      error: 'Bad Request',
      message: 'Username and password are required'
    });
  }

  const user = findByUsername(username);
  if (!user) {
    return res.status(401).json({
      status: 401,
      error: 'Unauthorized',
      message: 'Invalid credentials'
    });
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({
      status: 401,
      error: 'Unauthorized',
      message: 'Invalid credentials'
    });
  }

  const token = generateToken(user);
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role
  };
  if (user.patientId != null) payload.patientId = user.patientId;
  if (user.doctorId != null) payload.doctorId = user.doctorId;
  if (user.pharmacistId != null) payload.pharmacistId = user.pharmacistId;
  res.json({
    accessToken: token,
    user: payload
  });
});

module.exports = router;

