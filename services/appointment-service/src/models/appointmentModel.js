const { pool } = require('../config/db');

async function createAppointment(data) {
  const { patientId, doctorId, scheduledAt, status, notes } = data;
  const result = await pool.query(
    `INSERT INTO appointments (patient_id, doctor_id, scheduled_at, status, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [patientId, doctorId, scheduledAt, status || 'SCHEDULED', notes || null]
  );
  return result.rows[0];
}

async function getAppointments(patientId = null) {
  if (patientId != null) {
    const result = await pool.query(
      'SELECT * FROM appointments WHERE patient_id = $1 ORDER BY scheduled_at DESC',
      [patientId]
    );
    return result.rows;
  }
  const result = await pool.query('SELECT * FROM appointments ORDER BY scheduled_at DESC');
  return result.rows;
}

async function getAppointmentById(id) {
  const result = await pool.query('SELECT * FROM appointments WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function updateAppointment(id, data) {
  const existing = await getAppointmentById(id);
  if (!existing) return null;

  const merged = {
    patientId: data.patientId ?? existing.patient_id,
    doctorId: data.doctorId ?? existing.doctor_id,
    scheduledAt: data.scheduledAt ?? existing.scheduled_at,
    status: data.status ?? existing.status,
    notes: data.notes ?? existing.notes
  };

  const result = await pool.query(
    `UPDATE appointments
     SET patient_id = $1,
         doctor_id = $2,
         scheduled_at = $3,
         status = $4,
         notes = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [merged.patientId, merged.doctorId, merged.scheduledAt, merged.status, merged.notes, id]
  );

  return result.rows[0] || null;
}

async function deleteAppointment(id) {
  await pool.query('DELETE FROM appointments WHERE id = $1', [id]);
}

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment
};

