const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const dotenv = require('dotenv');
const { createProxyMiddleware } = require('http-proxy-middleware');
const authRoutes = require('./routes/authRoutes');
const { authenticate, authorize } = require('./middlewares/auth');

dotenv.config();

const app = express();

app.use(express.json());
app.use(morgan('dev'));
app.use(
  cors({
    origin: '*',
    credentials: true
  })
);

app.get('/health', (req, res) => {
  res.json({ status: 'UP' });
});

app.use('/auth', authRoutes);

function createServiceProxy(path, target, roles = []) {
  app.use(
    path,
    authenticate,
    authorize(roles),
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: (pathReq) => pathReq.replace(new RegExp(`^${path}`), '')
    })
  );
}

const patientTarget = process.env.PATIENT_SERVICE_URL || 'http://patient-service:8081';
const appointmentTarget =
  process.env.APPOINTMENT_SERVICE_URL || 'http://appointment-service:8082';
const billingTarget = process.env.BILLING_SERVICE_URL || 'http://billing-service:8083';
const prescriptionTarget =
  process.env.PRESCRIPTION_SERVICE_URL || 'http://prescription-service:8084';
const labTarget = process.env.LAB_SERVICE_URL || 'http://lab-service:8085';
const pharmacyTarget =
  process.env.PHARMACY_SERVICE_URL || 'http://pharmacy-service:8086';

createServiceProxy('/api/patients', patientTarget, ['ADMIN', 'DOCTOR', 'PATIENT']);
createServiceProxy('/api/appointments', appointmentTarget, [
  'ADMIN',
  'DOCTOR',
  'PATIENT'
]);
createServiceProxy('/api/billing', billingTarget, ['ADMIN', 'PATIENT']);
createServiceProxy('/api/prescriptions', prescriptionTarget, ['ADMIN', 'DOCTOR', 'PHARMACIST']);
createServiceProxy('/api/labs', labTarget, ['ADMIN', 'DOCTOR']);
createServiceProxy('/api/pharmacy', pharmacyTarget, ['ADMIN', 'PHARMACIST']);

module.exports = app;

