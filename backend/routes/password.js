
const express = require('express');
const bcrypt = require('bcrypt');

const rateLimit = require('express-rate-limit');

const pool = require('../config/db');

const authMiddleware = require('../middleware/auth');

const router = express.Router();

const passwordLimiter = rateLimit({

  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many attempts. Try again later.',
  },

});

router.post(
  '/change',
  authMiddleware,
  passwordLimiter,
  async (req, res) => {

    const {
      current_password,
      new_password,
    } = req.body || {};

    if (
      typeof current_password !== 'string' ||
      typeof new_password !== 'string' ||
      !current_password ||
      Buffer.byteLength(current_password, 'utf8') > 72 ||
      new_password.length < 8 ||
      Buffer.byteLength(new_password, 'utf8') > 72
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid password data',
      });

    }

    if (current_password === new_password) {

      return res.status(400).json({
        success: false,
        message: 'New password must be different',
      });

    }

    try {

      const result = await pool.query(
        `SELECT id, password_hash
         FROM users
         WHERE id = $1`,
        [req.user.id]
      );

      if (!result.rows.length) {

        return res.status(404).json({
          success: false,
          message: 'User not found',
        });

      }

      const user = result.rows[0];

      const valid = await bcrypt.compare(
        current_password,
        user.password_hash
      );

      if (!valid) {

        return res.status(400).json({
          success: false,
          message: 'Incorrect current password',
        });

      }

      const passwordHash = await bcrypt.hash(
        new_password,
        12
      );

      const updated = await pool.query(
        `UPDATE users
         SET
           password_hash = $1,
           password_changed_at = clock_timestamp()
         WHERE id = $2
           AND password_hash = $3
         RETURNING id`,
        [
          passwordHash,
          req.user.id,
          user.password_hash,
        ]
      );

      if (!updated.rows.length) {

        return res.status(409).json({
          success: false,
          message: 'Password has already changed',
        });

      }

      res.json({
        success: true,
        message: 'Password changed successfully',
      });

    } catch (error) {

      console.error(
        'Password change error:',
        error.message
      );

      res.status(500).json({
        success: false,
        message: 'Unable to change password',
      });

    }

  }
);

module.exports = router;
