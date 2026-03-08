import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import { fetchAppointments, createAppointment, fetchPatients } from '../api';
import '../styles/forms.css';

export default function AppointmentsPage() {
  const user = getCurrentUser();
  const isPatient = user?.role === 'PATIENT';
  const canCreate = user?.role === 'ADMIN' || user?.role === 'DOCTOR';
  const patientId = user?.patientId ?? null;
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    doctorId: (user?.doctorId ?? 1).toString(),
    scheduledAt: '',
    notes: '',
    amount: '0'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await fetchAppointments(isPatient ? patientId : null);
      setAppointments(Array.isArray(data) ? data : []);
    } catch {
      setAppointments([]);
    }
  };

  useEffect(() => {
    load();
  }, [isPatient, patientId]);

  useEffect(() => {
    if (canCreate && showForm) {
      (async () => {
        try {
          const data = await fetchPatients();
          setPatients(Array.isArray(data) ? data : []);
        } catch {
          setPatients([]);
        }
      })();
    }
  }, [canCreate, showForm]);

  const openForm = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setForm({
      patientId: patientId?.toString() || (patients[0]?.id?.toString() ?? ''),
      doctorId: (user?.doctorId ?? 1).toString(),
      scheduledAt: now.toISOString().slice(0, 16),
      notes: '',
      amount: '0'
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createAppointment({
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        notes: form.notes.trim() || null,
        amount: Number(form.amount) || 0
      });
      await load();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header-row">
        <h2>{isPatient ? 'My appointments' : 'Appointments'}</h2>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openForm}>
            Schedule appointment
          </button>
        )}
      </div>

      <div className="card">
        <table width="100%">
          <thead>
            <tr>
              <th align="left">ID</th>
              <th align="left">Patient</th>
              <th align="left">Doctor</th>
              <th align="left">Scheduled at</th>
              <th align="left">Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.patient_id}</td>
                <td>{a.doctor_id}</td>
                <td>{a.scheduled_at ? new Date(a.scheduled_at).toLocaleString() : '—'}</td>
                <td>{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && canCreate && (
        <div className="card form-card" style={{ marginTop: '1.5rem' }}>
          <h3>Schedule appointment</h3>
          <p className="text-muted">An invoice will be created automatically in Billing.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Patient *</label>
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                required
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} (ID {p.id})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Doctor ID *</label>
              <input
                type="number"
                min="1"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <label>Date & time *</label>
              <input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <label>Amount (for invoice)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="form-row">
              <label>Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create appointment'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}
