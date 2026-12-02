
const express = require('express');
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET ALL USER MESSAGES

router.get('/', async (req, res) => {
  try {

    const result = await pool.query(
      `SELECT *
       FROM messages
       WHERE user_id = $1
       ORDER BY created_at ASC, id ASC`,
      [req.user.id]
    );

    res.json({
      success: true,
      messages: result.rows,
    });

  } catch (error) {

    console.error('Messages error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to load messages',
    });

  }
});

// SEND DEMO MESSAGE

router.post('/', async (req, res) => {

  const doctorId = Number(req.body?.doctor_id);
  const message = req.body?.message;

  if (
    !Number.isSafeInteger(doctorId) ||
    doctorId <= 0 ||
    typeof message !== 'string' ||
    !message.trim() ||
    message.length > 500
  ) {

    return res.status(400).json({
      success: false,
      message: 'Invalid message data',
    });

  }

  try {

    const result = await pool.query(
      `INSERT INTO messages (
         user_id,
         doctor_id,
         message,
         sender
       )
       SELECT $1, id, $3, 'user'
       FROM doctors
       WHERE id = $2
         AND is_active = TRUE
       RETURNING *`,
      [
        req.user.id,
        doctorId,
        message.trim(),
      ]
    );

    if (!result.rows.length) {

      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });

    }

    res.status(201).json({
      success: true,
      message: result.rows[0],
    });

  } catch (error) {

    console.error('Send message error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to save message',
    });

  }
});

// CLEAR USER DEMO MESSAGES

router.delete('/', async (req, res) => {

  try {

    await pool.query(
      `DELETE FROM messages
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json({
      success: true,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: 'Unable to clear messages',
    });

  }

});

module.exports = router;
