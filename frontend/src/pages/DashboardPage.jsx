import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import {
  fetchPatients,
  fetchAppointments,
  fetchInvoices,
  fetchPrescriptions,
  fetchPharmacyOrders
} from '../api';
import './dashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    invoices: 0,
    prescriptions: 0
  });

  useEffect(() => {
    (async () => {
      try {
        const [patients, appts, inv, presc] = await Promise.all([
          fetchPatients().then((d) => d.length ?? 0).catch(() => 0),
          fetchAppointments().then((d) => d.length ?? 0).catch(() => 0),
          fetchInvoices().then((d) => (Array.isArray(d) ? d.length : 0)).catch(() => 0),
          fetchPrescriptions().then((d) => (Array.isArray(d) ? d.length : 0)).catch(() => 0)
        ]);
        setStats({ patients: patients, appointments: appts, invoices: inv, prescriptions: presc });
      } catch {
        // keep defaults
      }
    })();
  }, []);

  return (
    <Layout>
      <h2>Admin dashboard</h2>
      <p className="dashboard-intro">System-wide overview. You have full access to all modules.</p>
      <div className="card-grid">
        <div className="card stat-card">
          <h3>Patients</h3>
          <p className="stat-number">{stats.patients}</p>
        </div>
        <div className="card stat-card">
          <h3>Appointments</h3>
          <p className="stat-number">{stats.appointments}</p>
        </div>
        <div className="card stat-card">
          <h3>Invoices</h3>
          <p className="stat-number">{stats.invoices}</p>
        </div>
        <div className="card stat-card">
          <h3>Prescriptions</h3>
          <p className="stat-number">{stats.prescriptions}</p>
        </div>
      </div>
    </Layout>
  );
}

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [patientCount, setPatientCount] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const [appts, patients] = await Promise.all([
          fetchAppointments(),
          fetchPatients()
        ]);
        setAppointments(Array.isArray(appts) ? appts.slice(0, 5) : []);
        setPatientCount(Array.isArray(patients) ? patients.length : 0);
      } catch {
        setAppointments([]);
      }
    })();
  }, []);

  return (
    <Layout>
      <h2>Doctor dashboard</h2>
      <p className="dashboard-intro">Manage your schedule and view patients.</p>
      <div className="card-grid">
        <div className="card stat-card">
          <h3>Total patients</h3>
          <p className="stat-number">{patientCount}</p>
        </div>
        <div className="card stat-card">
          <h3>Recent appointments</h3>
          <p className="stat-number">{appointments.length}</p>
        </div>
      </div>
      {appointments.length > 0 && (
        <div className="card dashboard-section">
          <h3>Upcoming appointments</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient ID</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.patient_id}</td>
                  <td>{a.scheduled_at ? new Date(a.scheduled_at).toLocaleString() : '—'}</td>
                  <td>{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

function PatientDashboard() {
  const user = getCurrentUser();
  const patientId = user?.patientId;
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    if (patientId == null) return;
    (async () => {
      try {
        const [appts, presc, inv] = await Promise.all([
          fetchAppointments(patientId),
          fetchPrescriptions(patientId),
          fetchInvoices(patientId)
        ]);
        setAppointments(Array.isArray(appts) ? appts : []);
        setPrescriptions(Array.isArray(presc) ? presc : []);
        setInvoices(Array.isArray(inv) ? inv : []);
      } catch {
        setAppointments([]);
        setPrescriptions([]);
        setInvoices([]);
      }
    })();
  }, [patientId]);

  const pendingInvoices = invoices.filter((i) => i.status === 'PENDING');

  return (
    <Layout>
      <h2>My dashboard</h2>
      <p className="dashboard-intro">Your appointments, prescriptions, and billing summary.</p>
      <div className="card-grid">
        <div className="card stat-card">
          <h3>My appointments</h3>
          <p className="stat-number">{appointments.length}</p>
        </div>
        <div className="card stat-card">
          <h3>Prescriptions</h3>
          <p className="stat-number">{prescriptions.length}</p>
        </div>
        <div className="card stat-card">
          <h3>Pending invoices</h3>
          <p className="stat-number">{pendingInvoices.length}</p>
        </div>
      </div>
      {pendingInvoices.length > 0 && (
        <div className="card dashboard-section">
          <h3>Payments due</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pendingInvoices.slice(0, 5).map((i) => (
                <tr key={i.id}>
                  <td>#{i.id}</td>
                  <td>{i.amount}</td>
                  <td>{i.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

function PharmacistDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchPharmacyOrders();
        const list = Array.isArray(data) ? data : [];
        setOrders(list.filter((o) => o.status === 'PENDING'));
      } catch {
        setOrders([]);
      }
    })();
  }, []);

  return (
    <Layout>
      <h2>Pharmacy dashboard</h2>
      <p className="dashboard-intro">Orders awaiting dispensing. Use the Dispense orders page to fulfill them.</p>
      <div className="card-grid">
        <div className="card stat-card highlight">
          <h3>Pending orders</h3>
          <p className="stat-number">{orders.length}</p>
        </div>
      </div>
      {orders.length > 0 && (
        <div className="card dashboard-section">
          <h3>Recent pending</h3>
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
              {orders.slice(0, 5).map((o) => (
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
    </Layout>
  );
}

export default function DashboardPage() {
  const user = getCurrentUser();

  if (!user) return null;

  switch (user.role) {
    case 'ADMIN':
      return <AdminDashboard />;
    case 'DOCTOR':
      return <DoctorDashboard />;
    case 'PATIENT':
      return <PatientDashboard />;
    case 'PHARMACIST':
      return <PharmacistDashboard />;
    default:
      return <AdminDashboard />;
  }
}
