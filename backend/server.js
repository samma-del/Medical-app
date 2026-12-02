
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const pool = require('./config/db');

const app = express();

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '127.0.0.1';

// JWT SECRET

if (
  !process.env.JWT_SECRET ||
  !/^[a-f0-9]{64}$/i.test(process.env.JWT_SECRET)
) {
  console.error('JWT_SECRET is missing or invalid');
  process.exit(1);
}

// MIDDLEWARE

app.disable('x-powered-by');

app.use(cors({

  origin: [
    'http://localhost:8081',
    'http://127.0.0.1:8081',
  ],

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS',
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
  ],

}));

app.use(express.json({
  limit: '100kb',
}));

// DOCTOR IMAGES

app.use(
  '/images/doctors',
  express.static(
    path.join(__dirname, 'public', 'doctors'),
    {
      index: false,
      dotfiles: 'deny',
    }
  )
);

// MAIN

app.get('/', (req, res) => {

  res.json({
    success: true,
    message: 'Skin First API is running',
    version: '1.5.0',
  });

});

// HEALTH

app.get('/api/health', async (req, res) => {

  try {

    await pool.query('SELECT 1');

    res.json({
      success: true,
      server: 'running',
      database: 'connected',
    });

  } catch {

    res.status(503).json({
      success: false,
      database: 'disconnected',
    });

  }

});

// API ROUTES

const routes = [
  'auth',
  'profile',
  'doctors',
  'favorites',
  'appointments',
  'payments',
  'reviews',
  'messages',
  'notifications',
  'password',
];
for (const route of routes) {

  app.use(
    `/api/${route}`,
    require(`./routes/${route}`)
  );

}

// NOT FOUND

app.use((req, res) => {

  res.status(404).json({
    success: false,
    message: 'Route not found',
  });

});

// ERROR HANDLER

app.use((error, req, res, next) => {

  if (error.type === 'entity.parse.failed') {

    return res.status(400).json({
      success: false,
      message: 'Invalid JSON',
    });

  }

  if (error.type === 'entity.too.large') {

    return res.status(413).json({
      success: false,
      message: 'Request too large',
    });

  }

  console.error(error.message);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });

});

// START SERVER

async function startServer() {

  try {

    await pool.query('SELECT 1');

    console.log(
      'PostgreSQL connected successfully'
    );

    const server = app.listen(PORT, HOST);

    server.once('listening', () => {

      console.log(
        'Skin First backend started'
      );

      console.log(
        `Server: http://${HOST}:${PORT}`
      );

      routes.forEach(route => {
        console.log(`${route} API ready`);
      });

      console.log('Doctor images ready');

    });

    server.on('error', error => {

      console.error(error.message);

      pool.end().finally(() => {
        process.exit(1);
      });

    });

  } catch (error) {

    console.error(
      'Database connection failed:',
      error.message
    );

    await pool.end();

    process.exit(1);

  }

}

startServer();
