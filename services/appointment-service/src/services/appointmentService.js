const axios = require('axios');
const appointmentModel = require('../models/appointmentModel');

async function createAppointment(data) {
  const created = await appointmentModel.createAppointment(data);

  const billingUrl =
    process.env.BILLING_SERVICE_URL || 'http://billing-service:8083';

  try {
    await axios.post(`${billingUrl}/invoices`, {
      appointmentId: created.id,
      patientId: created.patient_id,
      amount: data.amount || 0,
      status: 'PENDING'
    });
  } catch (err) {
    // log and continue; appointment creation should not fail if billing fails
    console.error('Failed to call billing service', err.message);
  }

  return created;
}

async function listAppointments(patientId = null) {
  return appointmentModel.getAppointments(patientId);
}

async function getAppointment(id) {
  return appointmentModel.getAppointmentById(id);
}

async function updateAppointment(id, data) {
  return appointmentModel.updateAppointment(id, data);
}

async function deleteAppointment(id) {
  return appointmentModel.deleteAppointment(id);
}

module.exports = {
  createAppointment,
  listAppointments,
  getAppointment,
  updateAppointment,
  deleteAppointment
};

