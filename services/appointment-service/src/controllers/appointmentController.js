const Joi = require('joi');
const appointmentService = require('../services/appointmentService');

const createSchema = Joi.object({
  patientId: Joi.number().integer().required(),
  doctorId: Joi.number().integer().required(),
  scheduledAt: Joi.date().iso().required(),
  status: Joi.string().valid('SCHEDULED', 'COMPLETED', 'CANCELLED').optional(),
  notes: Joi.string().allow('', null).optional(),
  amount: Joi.number().min(0).optional()
});

async function createAppointment(req, res, next) {
  try {
    const { error, value } = createSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        details: error.details.map((d) => d.message)
      });
    }

    const created = await appointmentService.createAppointment(value);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function listAppointments(req, res, next) {
  try {
    const patientId = req.query.patientId
      ? Number(req.query.patientId)
      : null;
    const list = await appointmentService.listAppointments(patientId);
    res.json(list);
  } catch (err) {
    next(err);
  }
}

async function getAppointment(req, res, next) {
  try {
    const id = Number(req.params.id);
    const item = await appointmentService.getAppointment(id);
    if (!item) {
      return res.status(404).json({
        status: 404,
        error: 'Not Found',
        message: 'Appointment not found'
      });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function updateAppointment(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { error, value } = createSchema.min(1).validate(req.body);
    if (error) {
      return res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        details: error.details.map((d) => d.message)
      });
    }

    const updated = await appointmentService.updateAppointment(id, value);
    if (!updated) {
      return res.status(404).json({
        status: 404,
        error: 'Not Found',
        message: 'Appointment not found'
      });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function deleteAppointment(req, res, next) {
  try {
    const id = Number(req.params.id);
    await appointmentService.deleteAppointment(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createAppointment,
  listAppointments,
  getAppointment,
  updateAppointment,
  deleteAppointment
};

