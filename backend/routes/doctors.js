
const express = require('express');

const pool = require('../config/db');

const router = express.Router();

// GET ALL DOCTORS

router.get('/', async (req, res) => {

  try {

    const search =
      String(req.query.search || '').trim();

    const gender =
      String(req.query.gender || '');

    let query = `
      SELECT *
      FROM v_doctors
      WHERE 1 = 1
    `;

    const params = [];

    // Search by name, specialty or clinic

    if (search) {

      params.push(`%${search}%`);

      const index = params.length;

      query += `
        AND (
          full_name ILIKE $${index}
          OR specialty_kk ILIKE $${index}
          OR specialty_ru ILIKE $${index}
          OR specialty_en ILIKE $${index}
          OR clinic ILIKE $${index}
        )
      `;

    }

    // Filter by gender

    if (gender) {

      if (
        !['male', 'female', 'other'].includes(gender)
      ) {

        return res.status(400).json({
          success: false,
          message: 'Invalid gender',
        });

      }

      params.push(gender);

      query += `
        AND gender = $${params.length}
      `;

    }

    query += `
      ORDER BY rating DESC NULLS LAST, id ASC
    `;

    const result = await pool.query(
      query,
      params
    );

    res.json({

      success: true,

      count: result.rows.length,

      doctors: result.rows,

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({

      success: false,

      message: 'Unable to get doctors',

    });

  }

});

// GET ONE DOCTOR

router.get('/:id', async (req, res) => {

  try {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {

      return res.status(400).json({

        success: false,

        message: 'Invalid doctor ID',

      });

    }

    const result = await pool.query(

      `SELECT *
       FROM v_doctors
       WHERE id = $1`,

      [id]

    );

    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: 'Doctor not found',

      });

    }

    res.json({

      success: true,

      doctor: result.rows[0],

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({

      success: false,

      message: 'Unable to get doctor',

    });

  }

});

// GET DOCTOR SCHEDULE

router.get('/:id/schedules', async (req, res) => {

  try {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {

      return res.status(400).json({

        success: false,

        message: 'Invalid doctor ID',

      });

    }

    const result = await pool.query(

      `SELECT
         s.id,
         s.doctor_id,
         s.appointment_date::text,
         s.start_time,
         s.end_time,
         s.is_available
       FROM schedules s
       JOIN doctors d
         ON d.id = s.doctor_id
       WHERE s.doctor_id = $1
         AND d.is_active = TRUE
         AND s.is_available = TRUE
         AND (
           s.appointment_date + s.start_time
         ) > (
           CURRENT_TIMESTAMP
           AT TIME ZONE 'Asia/Almaty'
         )
         AND NOT EXISTS (
           SELECT 1
           FROM appointments a
           WHERE a.schedule_id = s.id
             AND a.status IN (
               'pending',
               'confirmed'
             )
         )
       ORDER BY
         s.appointment_date,
         s.start_time`,

      [id]

    );

    res.json({

      success: true,

      count: result.rows.length,

      schedules: result.rows,

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({

      success: false,

      message: 'Unable to get schedules',

    });

  }

});

module.exports = router;
