
const express = require('express');

const bcrypt = require('bcrypt');

const jwt = require('jsonwebtoken');

const { rateLimit } = require('express-rate-limit');

const pool = require('../config/db');

const router = express.Router();

// LIMIT LOGIN ATTEMPTS

const authLimiter = rateLimit({

  windowMs: 15 * 60 * 1000,

  limit: 20,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many attempts. Try again later.',
  },

});

router.use(authLimiter);

// CREATE TOKEN

function createToken(user) {

  return jwt.sign(
    {},
    process.env.JWT_SECRET,
    {
      subject: String(user.id),
      algorithm: 'HS256',
      issuer: 'skin-first',
      audience: 'skin-first-app',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    }
  );

}

// REGISTER

router.post('/register', async (req, res) => {

  try {

    const {
      full_name,
      email,
      phone,
      password,
      language,
    } = req.body || {};

    if (
      typeof full_name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {

      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      });

    }

    const cleanName = full_name.trim();

    const cleanEmail = email.trim().toLowerCase();

    const cleanPhone =
      typeof phone === 'string'
        ? phone.trim()
        : null;

    // VALIDATION

    if (
      cleanName.length < 2 ||
      cleanName.length > 150
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid name',
      });

    }

    if (
      cleanEmail.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid email',
      });

    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {

      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters and at most 72 bytes',
      });

    }

    if (
      cleanPhone &&
      !/^\+?[\d\s()-]{7,20}$/.test(cleanPhone)
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid phone number',
      });

    }

    const selectedLanguage =
      ['kk', 'ru', 'en'].includes(language)
        ? language
        : 'kk';

    // CHECK EMAIL

    const existingUser = await pool.query(

      `SELECT id
       FROM users
       WHERE LOWER(email) = $1`,

      [cleanEmail]

    );

    if (existingUser.rows.length > 0) {

      return res.status(409).json({
        success: false,
        message: 'Unable to register with this email',
      });

    }

    // HASH PASSWORD

    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    // INSERT USER

    const result = await pool.query(

      `INSERT INTO users (
        full_name,
        email,
        phone,
        password_hash,
        language
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING
        id,
        full_name,
        email,
        phone,
        language,
        role,
        created_at`,

      [
        cleanName,
        cleanEmail,
        cleanPhone || null,
        passwordHash,
        selectedLanguage,
      ]

    );

    const user = result.rows[0];

    const token = createToken(user);

    return res.status(201).json({

      success: true,

      message: 'Registration successful',

      token,

      user,

    });

  } catch (error) {

    if (error.code === '23505') {

      return res.status(409).json({
        success: false,
        message: 'Unable to register with this email',
      });

    }

    console.error(
      'Registration error:',
      error.code || error.name
    );

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });

  }

});

// LOGIN

router.post('/login', async (req, res) => {

  try {

    const {
      email,
      password,
    } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      email.length > 150 ||
      !password ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {

      return res.status(400).json({
        success: false,
        message: 'Valid email and password are required',
      });

    }

    const result = await pool.query(

      `SELECT
        id,
        full_name,
        email,
        phone,
        password_hash,
        language,
        role
       FROM users
       WHERE LOWER(email) = $1`,

      [email.trim().toLowerCase()]

    );

    const user = result.rows[0];

    const validPassword = user
      ? await bcrypt.compare(
          password,
          user.password_hash
        )
      : false;

    if (!user || !validPassword) {

      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password',
      });

    }

    const token = createToken(user);

    const {
      password_hash,
      ...safeUser
    } = user;

    return res.json({

      success: true,

      message: 'Login successful',

      token,

      user: safeUser,

    });

  } catch (error) {

    console.error(
      'Login error:',
      error.code || error.name
    );

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });

  }

});

module.exports = router;
