import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import { fetchLabReports, createLabReport, fetchPatients } from '../api';
import '../styles/forms.css';

export default function LabResultsPage() {
  const user = getCurrentUser();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'DOCTOR';
  const [reports, setReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: (user?.doctorId ?? 1).toString(),
    description: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await fetchLabReports();
      setReports(Array.isArray(data) ? data : []);
    } catch {
      setReports([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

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
      patient_id: patients[0]?.id?.toString() ?? '',
      doctor_id: (user?.doctorId ?? 1).toString(),
      description: ''
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createLabReport({
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
        description: form.description.trim()
      });
      await load();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create lab report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header-row">
        <h2>Laboratory results</h2>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openForm}>
            New lab report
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
              <th align="left">Description</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id || r._id}>
                <td>{r.id ?? r._id}</td>
                <td>{r.patient_id}</td>
                <td>{r.doctor_id}</td>
                <td>{r.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && canCreate && (
        <div className="card form-card" style={{ marginTop: '1.5rem' }}>
          <h3>New lab report</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Patient *</label>
              <select
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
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
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <label>Description *</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                placeholder="e.g. Blood count, COVID-19 PCR"
              />
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create report'}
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
