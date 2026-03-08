import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import { fetchInvoices, payInvoice } from '../api';
import '../styles/forms.css';

export default function BillingPage() {
  const user = getCurrentUser();
  const isPatient = user?.role === 'PATIENT';
  const canMarkPaid = user?.role === 'ADMIN';
  const patientId = user?.patientId ?? null;
  const [invoices, setInvoices] = useState([]);
  const [payingId, setPayingId] = useState(null);

  const load = async () => {
    try {
      const data = await fetchInvoices(isPatient ? patientId : null);
      const list = Array.isArray(data) ? data : (data?.content ?? []);
      setInvoices(list);
    } catch {
      setInvoices([]);
    }
  };

  useEffect(() => {
    load();
  }, [isPatient, patientId]);

  const handlePay = async (id) => {
    setPayingId(id);
    try {
      await payInvoice(id);
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setPayingId(null);
    }
  };

  return (
    <Layout>
      <h2>{isPatient ? 'My invoices' : 'Billing'}</h2>
      <div className="card">
        <table width="100%">
          <thead>
            <tr>
              <th align="left">ID</th>
              <th align="left">Appointment</th>
              <th align="left">Patient</th>
              <th align="left">Amount</th>
              <th align="left">Status</th>
              {canMarkPaid && <th align="left">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td>{i.id}</td>
                <td>{i.appointmentId}</td>
                <td>{i.patientId}</td>
                <td>{i.amount}</td>
                <td>{i.status}</td>
                {canMarkPaid && (
                  <td>
                    {i.status === 'PENDING' ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={payingId === i.id}
                        onClick={() => handlePay(i.id)}
                      >
                        {payingId === i.id ? '…' : 'Mark as paid'}
                      </button>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
