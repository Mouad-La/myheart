import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import {
  fetchPharmacyOrders,
  createPharmacyOrder,
  dispenseOrder,
  rejectOrder,
  fetchPrescriptions
} from '../api';
import './dashboard.css';
import '../styles/forms.css';

export default function PharmacyPage() {
  const user = getCurrentUser();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'PHARMACIST';
  const [orders, setOrders] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    prescriptionId: '',
    patientId: '',
    pharmacistId: (user?.pharmacistId ?? 1).toString()
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchPharmacyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (canCreate && showForm) {
      (async () => {
        try {
          const data = await fetchPrescriptions();
          setPrescriptions(Array.isArray(data) ? data : []);
        } catch {
          setPrescriptions([]);
        }
      })();
    }
  }, [canCreate, showForm]);

  const openForm = () => {
    const first = prescriptions[0];
    setForm({
      prescriptionId: first?.id?.toString() ?? '',
      patientId: first?.patientId?.toString() ?? '',
      pharmacistId: (user?.pharmacistId ?? 1).toString()
    });
    setError('');
    setShowForm(true);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createPharmacyOrder({
        prescriptionId: Number(form.prescriptionId),
        patientId: Number(form.patientId),
        pharmacistId: Number(form.pharmacistId)
      });
      await load();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDispense = async (id) => {
    setActionLoading(id);
    try {
      await dispenseOrder(id);
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await rejectOrder(id);
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const pending = orders.filter((o) => o.status === 'PENDING');
  const other = orders.filter((o) => o.status !== 'PENDING');

  return (
    <Layout>
      <div className="page-header-row">
        <h2>Dispense orders</h2>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openForm}>
            New pharmacy order
          </button>
        )}
      </div>
      <p className="dashboard-intro">
        Fulfill or reject prescription orders. Create an order from a prescription to send it to the pharmacy queue.
      </p>

      {showForm && canCreate && (
        <div className="card form-card" style={{ marginBottom: '1.5rem' }}>
          <h3>New pharmacy order</h3>
          <p className="text-muted">Link a prescription to a pharmacy order so it can be dispensed.</p>
          <form onSubmit={handleCreateOrder}>
            <div className="form-row">
              <label>Prescription *</label>
              <select
                value={form.prescriptionId}
                onChange={(e) => {
                  const p = prescriptions.find((x) => x.id.toString() === e.target.value);
                  setForm({
                    ...form,
                    prescriptionId: e.target.value,
                    patientId: p ? p.patientId.toString() : form.patientId
                  });
                }}
                required
              >
                <option value="">Select prescription</option>
                {prescriptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} – Patient {p.patientId}, {p.medication}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Patient ID *</label>
              <input
                type="number"
                min="1"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <label>Pharmacist ID *</label>
              <input
                type="number"
                min="1"
                value={form.pharmacistId}
                onChange={(e) => setForm({ ...form, pharmacistId: e.target.value })}
                required
              />
            </div>
            {error && <div className="form-error">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create order'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="card"><p>Loading orders…</p></div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="card dashboard-section">
              <h3>Pending ({pending.length})</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Prescription</th>
                    <th>Patient</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>{o.prescriptionId}</td>
                      <td>{o.patientId}</td>
                      <td>{o.status}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={actionLoading === o.id}
                          onClick={() => handleDispense(o.id)}
                        >
                          {actionLoading === o.id ? '…' : 'Dispense'}
                        </button>
                        {' '}
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={actionLoading === o.id}
                          onClick={() => handleReject(o.id)}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pending.length === 0 && orders.length === 0 && !showForm && (
            <div className="card">
              <p>No pharmacy orders yet. Create a prescription (as doctor), then add a pharmacy order above to see it here and dispense it.</p>
            </div>
          )}
          {other.length > 0 && (
            <div className="card dashboard-section">
              <h3>Other orders</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Prescription</th>
                    <th>Patient</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {other.slice(0, 10).map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>{o.prescriptionId}</td>
                      <td>{o.patientId}</td>
                      <td>{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
