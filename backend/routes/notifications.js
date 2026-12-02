
const express = require('express');
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET NOTIFICATIONS

router.get('/', async (req, res) => {

  try {

    const result = await pool.query(
      `SELECT
         n.id,
         n.appointment_id,
         n.title_key,
         n.message_key,
         n.is_read,
         n.created_at,
         d.full_name AS doctor_name
       FROM notifications n
       LEFT JOIN appointments a
         ON a.id = n.appointment_id
         AND a.user_id = n.user_id
       LEFT JOIN schedules s
         ON s.id = a.schedule_id
       LEFT JOIN doctors d
         ON d.id = s.doctor_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC, n.id DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      notifications: result.rows,
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to load notifications',
    });

  }

});

// MARK ALL AS READ

router.patch('/read-all', async (req, res) => {

  try {

    await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json({
      success: true,
    });

  } catch {

    res.status(500).json({
      success: false,
      message: 'Unable to update notifications',
    });

  }

});

// MARK ONE AS READ

router.patch('/:id/read', async (req, res) => {

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {

    return res.status(400).json({
      success: false,
      message: 'Invalid notification ID',
    });

  }

  try {

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1
         AND user_id = $2
       RETURNING id`,
      [id, req.user.id]
    );

    if (!result.rows.length) {

      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });

    }

    res.json({
      success: true,
    });

  } catch {

    res.status(500).json({
      success: false,
      message: 'Unable to update notification',
    });

  }

});

module.exports = router;
