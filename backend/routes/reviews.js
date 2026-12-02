
const express = require('express');

const pool = require('../config/db');

const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// CREATE OR UPDATE DEMO REVIEW

router.post('/', async (req, res) => {

  const appointmentId = Number(
    req.body?.appointment_id
  );

  const rating = Number(req.body?.rating);

  const comment = req.body?.comment ?? '';

  if (
    !Number.isSafeInteger(appointmentId) ||
    appointmentId <= 0 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    typeof comment !== 'string' ||
    comment.length > 500
  ) {

    return res.status(400).json({
      success: false,
      message: 'Invalid review data',
    });

  }

  try {

    const result = await pool.query(
      `INSERT INTO reviews (
         appointment_id,
         rating,
         comment
       )
       SELECT
         id,
         $3,
         $4
       FROM appointments
       WHERE id = $1
         AND user_id = $2
         AND status = 'completed'
       ON CONFLICT (appointment_id)
       DO UPDATE SET
         rating = EXCLUDED.rating,
         comment = EXCLUDED.comment
       RETURNING *`,
      [
        appointmentId,
        req.user.id,
        rating,
        comment.trim(),
      ]
    );

    if (!result.rows.length) {

      return res.status(409).json({
        success: false,
        message: 'Review requires a completed appointment',
      });

    }

    res.json({
      success: true,
      message: 'Demo review saved',
      review: result.rows[0],
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to save review',
    });

  }
});

// GET USER REVIEWS

router.get('/', async (req, res) => {

  try {

    const result = await pool.query(
      `SELECT
         r.id,
         r.appointment_id,
         r.rating,
         r.comment,
         r.created_at,
         d.full_name AS doctor_name
       FROM reviews r
       JOIN appointments a
         ON a.id = r.appointment_id
       JOIN schedules s
         ON s.id = a.schedule_id
       JOIN doctors d
         ON d.id = s.doctor_id
       WHERE a.user_id = $1
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      reviews: result.rows,
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to get reviews',
    });

  }
});

module.exports = router;
