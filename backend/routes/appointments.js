
const express = require('express');

const pool = require('../config/db');

const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET ALL APPOINTMENTS

router.get('/', async (req, res) => {
  try {

    const result = await pool.query(
      `SELECT *
       FROM v_appointments
       WHERE user_id = $1
       ORDER BY appointment_date DESC, start_time DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      appointments: result.rows,
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to get appointments',
    });

  }
});

// GET ONE APPOINTMENT

router.get('/:id', async (req, res) => {
  try {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM v_appointments
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.json({
      success: true,
      appointment: result.rows[0],
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to get appointment',
    });

  }
});

// CREATE APPOINTMENT

router.post('/', async (req, res) => {

  const scheduleId = Number(req.body?.schedule_id);

  if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid schedule ID',
    });
  }

  let client;

  try {

    client = await pool.connect();

    await client.query('BEGIN');

    const schedule = await client.query(
      `SELECT
         s.id,
         s.doctor_id,
         d.price
       FROM schedules s
       JOIN doctors d
         ON d.id = s.doctor_id
       WHERE s.id = $1
         AND s.is_available = TRUE
         AND d.is_active = TRUE
         AND d.price IS NOT NULL
         AND (s.appointment_date + s.start_time) >
             (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Almaty')
       FOR UPDATE OF s`,
      [scheduleId]
    );

    if (!schedule.rows.length) {

      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: 'Schedule is unavailable',
      });

    }

    const occupied = await client.query(
      `SELECT id
       FROM appointments
       WHERE schedule_id = $1
         AND status IN ('pending', 'confirmed')`,
      [scheduleId]
    );

    if (occupied.rows.length) {

      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: 'This time is already booked',
      });

    }

    const result = await client.query(
      `INSERT INTO appointments (
         user_id,
         schedule_id,
         price,
         status
       )
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
      [
        req.user.id,
        scheduleId,
        schedule.rows[0].price,
      ]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Demo appointment created',
      appointment: result.rows[0],
    });

  } catch (error) {

    if (client) {
      await client.query('ROLLBACK');
    }

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'This time is already booked',
      });
    }

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to create appointment',
    });

  } finally {

    if (client) client.release();

  }
});

// CANCEL APPOINTMENT

router.patch('/:id/cancel', async (req, res) => {

  const id = Number(req.params.id);

  const reason = req.body?.reason;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID',
    });
  }

  if (typeof reason !== 'string' || reason.length > 500) {
    return res.status(400).json({
      success: false,
      message: 'Invalid cancellation reason',
    });
  }

  let client;

  try {

    client = await pool.connect();

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE appointments
       SET
         status = 'cancelled',
         cancellation_reason = $1
       WHERE id = $2
         AND user_id = $3
         AND status IN ('pending', 'confirmed')
       RETURNING *`,
      [reason.trim(), id, req.user.id]
    );

    if (!result.rows.length) {

      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: 'Appointment cannot be cancelled',
      });

    }

    await client.query(
      `UPDATE payments
       SET payment_status = 'cancelled'
       WHERE appointment_id = $1
         AND is_demo = TRUE`,
      [id]
    );

    await client.query(
      `INSERT INTO notifications (
         user_id,
         appointment_id,
         title_key
       )
       VALUES ($1, $2, $3)`,
      [
        req.user.id,
        id,
        'appointmentCancelled',
      ]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Demo appointment cancelled',
      appointment: result.rows[0],
    });

  } catch (error) {

    if (client) {
      await client.query('ROLLBACK');
    }

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to cancel appointment',
    });

  } finally {

    if (client) client.release();

  }
});

// COMPLETE DEMO APPOINTMENT

router.patch('/:id/complete', async (req, res) => {

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID',
    });
  }

  let client;

  try {

    client = await pool.connect();

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE appointments
       SET status = 'completed'
       WHERE id = $1
         AND user_id = $2
         AND status = 'confirmed'
       RETURNING *`,
      [id, req.user.id]
    );

    if (!result.rows.length) {

      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: 'Appointment cannot be completed',
      });

    }

    await client.query(
      `INSERT INTO notifications (
         user_id,
         appointment_id,
         title_key
       )
       VALUES ($1, $2, $3)`,
      [
        req.user.id,
        id,
        'appointmentCompleted',
      ]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Demo appointment completed',
      appointment: result.rows[0],
    });

  } catch (error) {

    if (client) {
      await client.query('ROLLBACK');
    }

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to complete appointment',
    });

  } finally {

    if (client) client.release();

  }
});

module.exports = router;
