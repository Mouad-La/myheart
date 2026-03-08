const express = require('express');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { initDb } = require('./config/db');
const appointmentRoutes = require('./routes/appointmentRoutes');
const errorHandler = require('./middlewares/errorHandler');

dotenv.config();

const app = express();

app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'UP' });
});

app.use('/appointments', appointmentRoutes);

app.use(errorHandler);

async function start() {
  await initDb();
}

module.exports = { app, start };

