
const express = require('express');

const pool = require('../config/db');

const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// DEMO PAYMENT

router.post('/', async (req, res) => {

  const appointmentId = Number(
    req.body?.appointment_id
  );

  const method = req.body?.payment_method;

  const allowedMethods = [
    'card',
    'kaspi',
    'applePay',
    'googlePay',
    'paypal',
  ];

  if (
    !Number.isSafeInteger(appointmentId) ||
    appointmentId <= 0 ||
    !allowedMethods.includes(method)
  ) {

    return res.status(400).json({
      success: false,
      message: 'Invalid payment data',
    });

  }

  let client;

  try {

    client = await pool.connect();

    await client.query('BEGIN');

    const result = await client.query(
      `SELECT a.*
       FROM appointments a
       JOIN schedules s
         ON s.id = a.schedule_id
       JOIN doctors d
         ON d.id = s.doctor_id
       WHERE a.id = $1
         AND a.user_id = $2
         AND a.status = 'pending'
         AND s.is_available = TRUE
         AND d.is_active = TRUE
         AND (s.appointment_date + s.start_time) >
             (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Almaty')
       FOR UPDATE OF a`,
      [appointmentId, req.user.id]
    );

    if (!result.rows.length) {

      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: 'Appointment is unavailable for payment',
      });

    }

    const appointment = result.rows[0];

    const payment = await client.query(
      `INSERT INTO payments (
         appointment_id,
         amount,
         currency,
         payment_method,
         payment_status,
         is_demo
       )
       VALUES (
         $1, $2, 'KZT', $3, 'paid', TRUE
       )
       RETURNING *`,
      [
        appointmentId,
        appointment.price,
        method,
      ]
    );

    await client.query(
      `UPDATE appointments
       SET status = 'confirmed'
       WHERE id = $1`,
      [appointmentId]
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
        appointmentId,
        'appointmentConfirmed',
      ]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Demo payment successful',
      payment: payment.rows[0],
    });

  } catch (error) {

    if (client) {
      await client.query('ROLLBACK');
    }

    if (error.code === '23505') {

      return res.status(409).json({
        success: false,
        message: 'Appointment already paid',
      });

    }

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Demo payment failed',
    });

  } finally {

    if (client) client.release();

  }
});

// GET USER PAYMENTS

router.get('/', async (req, res) => {

  try {

    const result = await pool.query(
      `SELECT p.*
       FROM payments p
       JOIN appointments a
         ON a.id = p.appointment_id
       WHERE a.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      payments: result.rows,
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to get payments',
    });

  }
});

module.exports = router;
