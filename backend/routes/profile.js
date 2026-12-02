
const express = require('express');

const pool = require('../config/db');

const authMiddleware =
  require('../middleware/auth');

const router = express.Router();

// PROTECT ALL PROFILE ROUTES

router.use(authMiddleware);

// GET PROFILE

router.get('/', async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT
        id,
        full_name,
        email,
        phone,
        avatar_url,
        language,
        role,
        created_at
       FROM users
       WHERE id = $1`,

      [req.user.id]

    );

    if (result.rows.length === 0) {

      return res.status(404).json({
        success: false,
        message: 'User not found',
      });

    }

    return res.json({
      success: true,
      user: result.rows[0],
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: 'Unable to get profile',
    });

  }

});

// UPDATE PROFILE

router.put('/', async (req, res) => {

  try {

    const {
      full_name,
      phone,
      language,
    } = req.body || {};

    if (
      typeof full_name !== 'string' ||
      full_name.trim().length < 2 ||
      full_name.trim().length > 150
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid name',
      });

    }

    if (
      phone !== undefined &&
      phone !== null &&
      typeof phone !== 'string'
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid phone number',
      });

    }

    const cleanPhone =
      typeof phone === 'string'
        ? phone.trim()
        : null;

    if (
      cleanPhone &&
      !/^\+?[\d\s()-]{7,20}$/.test(cleanPhone)
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid phone number',
      });

    }

    if (!['kk', 'ru', 'en'].includes(language)) {

      return res.status(400).json({
        success: false,
        message: 'Invalid language',
      });

    }

    const result = await pool.query(

      `UPDATE users
       SET
         full_name = $1,
         phone = $2,
         language = $3
       WHERE id = $4
       RETURNING
         id,
         full_name,
         email,
         phone,
         avatar_url,
         language,
         role`,

      [
        full_name.trim(),
        cleanPhone || null,
        language,
        req.user.id,
      ]

    );

    if (result.rows.length === 0) {

      return res.status(404).json({
        success: false,
        message: 'User not found',
      });

    }

    return res.json({
      success: true,
      message: 'Profile updated',
      user: result.rows[0],
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: 'Unable to update profile',
    });

  }

});

module.exports = router;
