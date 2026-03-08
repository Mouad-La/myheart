import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import { fetchPrescriptions, createPrescription, fetchPatients } from '../api';
import '../styles/forms.css';

export default function PrescriptionsPage() {
  const user = getCurrentUser();
  const isPatient = user?.role === 'PATIENT';
  const canCreate = user?.role === 'ADMIN' || user?.role === 'DOCTOR';
  const patientId = user?.patientId ?? null;
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    doctorId: user?.doctorId ?? '',
    medication: '',
    dosage: '',
    instructions: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await fetchPrescriptions(isPatient ? patientId : null);
      setItems(Array.isArray(data) ? data : (data?.content ?? []));
    } catch {
      setItems([]);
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
    setForm({
      patientId: patientId?.toString() || (patients[0]?.id?.toString() ?? ''),
      doctorId: (user?.doctorId ?? 1).toString(),
      medication: '',
      dosage: '',
      instructions: ''
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createPrescription({
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        medication: form.medication.trim(),
        dosage: form.dosage.trim(),
        instructions: form.instructions.trim() || null
      });
      await load();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create prescription');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header-row">
        <h2>{isPatient ? 'My prescriptions' : 'Prescriptions'}</h2>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openForm}>
            New prescription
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
              <th align="left">Medication</th>
              <th align="left">Dosage</th>
              <th align="left">Instructions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.patientId}</td>
                <td>{p.doctorId}</td>
                <td>{p.medication}</td>
                <td>{p.dosage}</td>
                <td>{p.instructions || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && canCreate && (
        <div className="card form-card" style={{ marginTop: '1.5rem' }}>
          <h3>New prescription</h3>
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
              <label>Medication *</label>
              <input
                value={form.medication}
                onChange={(e) => setForm({ ...form, medication: e.target.value })}
                required
                placeholder="e.g. Paracetamol 500mg"
              />
            </div>
            <div className="form-row">
              <label>Dosage *</label>
              <input
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                required
                placeholder="e.g. 1 tablet twice daily"
              />
            </div>
            <div className="form-row">
              <label>Instructions</label>
              <textarea
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                placeholder="Additional instructions"
              />
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create prescription'}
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
