import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import {
  fetchPatients,
  createPatient,
  updatePatient,
  deletePatient
} from '../api';
import '../styles/forms.css';

const emptyPatient = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  phone: '',
  email: '',
  medicalRecordNumber: ''
};

export default function PatientsPage() {
  const user = getCurrentUser();
  const canEdit = user?.role === 'ADMIN' || user?.role === 'DOCTOR';
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPatient);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await fetchPatients();
      setPatients(Array.isArray(data) ? data : []);
    } catch {
      setPatients([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyPatient);
    setError('');
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      firstName: p.firstName || '',
      lastName: p.lastName || '',
      dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
      gender: p.gender || '',
      address: p.address || '',
      phone: p.phone || '',
      email: p.email || '',
      medicalRecordNumber: p.medicalRecordNumber || ''
    });
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyPatient);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth || null
      };
      if (editingId) {
        await updatePatient(editingId, payload);
      } else {
        await createPatient(payload);
      }
      await load();
      closeForm();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors || err.message || 'Request failed';
      setError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await deletePatient(id);
      await load();
      if (editingId === id) closeForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Layout>
      <div className="page-header-row">
        <h2>Patients</h2>
        {canEdit && (
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add patient
          </button>
        )}
      </div>

      <div className="card">
        <table width="100%">
          <thead>
            <tr>
              <th align="left">ID</th>
              <th align="left">First name</th>
              <th align="left">Last name</th>
              <th align="left">Phone</th>
              {canEdit && <th align="left">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.firstName}</td>
                <td>{p.lastName}</td>
                <td>{p.phone || '—'}</td>
                {canEdit && (
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && canEdit && (
        <div className="card form-card" style={{ marginTop: '1.5rem' }}>
          <h3>{editingId ? 'Edit patient' : 'Register new patient'}</h3>
          <p className="text-muted">
            {editingId ? 'Update patient details.' : 'First patient you create gets ID 1. Demo user "patient" is linked to patient ID 1 for My profile.'}
          </p>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>First name *</label>
              <input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
                maxLength={100}
              />
            </div>
            <div className="form-row">
              <label>Last name *</label>
              <input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
                maxLength={100}
              />
            </div>
            <div className="form-row">
              <label>Date of birth</label>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="form-row">
              <label>Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="">—</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div className="form-row">
              <label>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                maxLength={20}
              />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                maxLength={255}
              />
            </div>
            <div className="form-row">
              <label>Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                maxLength={255}
              />
            </div>
            <div className="form-row">
              <label>Medical record number</label>
              <input
                value={form.medicalRecordNumber}
                onChange={(e) => setForm({ ...form, medicalRecordNumber: e.target.value })}
                maxLength={255}
              />
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : editingId ? 'Update' : 'Create'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={closeForm} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}
