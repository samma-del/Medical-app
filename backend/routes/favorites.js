
const express = require('express');

const pool = require('../config/db');

const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET FAVORITES

router.get('/', async (req, res) => {
  try {

    const result = await pool.query(
      `SELECT *
       FROM v_favorites
       WHERE user_id = $1
       ORDER BY id`,
      [req.user.id]
    );

    res.json({
      success: true,
      favorites: result.rows,
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to get favorites',
    });

  }
});

// ADD FAVORITE

router.post('/:doctorId', async (req, res) => {
  try {

    const doctorId = Number(req.params.doctorId);

    if (!Number.isSafeInteger(doctorId) || doctorId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID',
      });
    }

    const doctor = await pool.query(
      `SELECT id
       FROM doctors
       WHERE id = $1
       AND is_active = TRUE`,
      [doctorId]
    );

    if (!doctor.rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    await pool.query(
      `INSERT INTO favorites (
        user_id,
        doctor_id
      )
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING`,
      [req.user.id, doctorId]
    );

    res.json({
      success: true,
      message: 'Doctor added to favorites',
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to add favorite',
    });

  }
});

// DELETE FAVORITE

router.delete('/:doctorId', async (req, res) => {
  try {

    const doctorId = Number(req.params.doctorId);

    if (!Number.isSafeInteger(doctorId) || doctorId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID',
      });
    }

    await pool.query(
      `DELETE FROM favorites
       WHERE user_id = $1
       AND doctor_id = $2`,
      [req.user.id, doctorId]
    );

    res.json({
      success: true,
      message: 'Doctor removed from favorites',
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to remove favorite',
    });

  }
});

module.exports = router;
