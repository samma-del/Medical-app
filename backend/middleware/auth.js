
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function authMiddleware(req, res, next) {

  const authorization =
    req.headers.authorization;

  if (
    !authorization ||
    !authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({
      success: false,
      message: 'Authorization required',
    });
  }

  const token = authorization.slice(7);

  let decoded;

  try {

    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ['HS256'],
        issuer: 'skin-first',
        audience: 'skin-first-app',
      }
    );

  } catch {

    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });

  }

  const userId = Number(decoded.sub);

  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0 ||
    !Number.isInteger(decoded.iat)
  ) {

    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });

  }

  try {

    const result = await pool.query(
      `SELECT id, password_changed_at
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (!result.rows.length) {

      return res.status(401).json({
        success: false,
        message: 'User not found',
      });

    }

    const user = result.rows[0];

    if (user.password_changed_at) {

      const changedAt = Math.floor(
        new Date(
          user.password_changed_at
        ).getTime() / 1000
      );

      if (decoded.iat <= changedAt) {

        return res.status(401).json({
          success: false,
          message: 'Session expired. Please log in again.',
        });

      }

    }

    req.user = {
      id: userId,
    };

    next();

  } catch (error) {

    console.error(
      'Authentication error:',
      error.message
    );

    res.status(500).json({
      success: false,
      message: 'Authentication failed',
    });

  }

}

module.exports = authMiddleware;
