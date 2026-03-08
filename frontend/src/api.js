import axios from 'axios';

const api = axios.create();

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password });
  const { accessToken, user } = res.data;
  localStorage.setItem('token', accessToken);
  localStorage.setItem('user', JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getCurrentUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

export async function fetchPatients() {
  const res = await api.get('/api/patients');
  return res.data.content || res.data;
}

export async function fetchPatient(id) {
  const res = await api.get(`/api/patients/${id}`);
  return res.data;
}

export async function fetchAppointments(patientId = null) {
  const url = patientId != null
    ? `/api/appointments?patientId=${patientId}`
    : '/api/appointments';
  const res = await api.get(url);
  return res.data;
}

export async function fetchInvoices(patientId = null) {
  const url = patientId != null
    ? `/api/billing/invoices?patientId=${patientId}`
    : '/api/billing/invoices';
  const res = await api.get(url);
  const data = res.data;
  return data.content ?? data;
}

export async function fetchPrescriptions(patientId = null) {
  if (patientId != null) {
    const res = await api.get(`/api/prescriptions/patient/${patientId}`);
    return res.data;
  }
  const res = await api.get('/api/prescriptions');
  return res.data.content || res.data;
}

export async function fetchLabReports() {
  const res = await api.get('/api/labs/labs/reports');
  return res.data;
}

export async function fetchPharmacyOrders() {
  const res = await api.get('/api/pharmacy/pharmacy/orders');
  return res.data.content || res.data;
}

export async function dispenseOrder(id, notes) {
  const url = notes ? `/api/pharmacy/pharmacy/orders/${id}/dispense?notes=${encodeURIComponent(notes)}` : `/api/pharmacy/pharmacy/orders/${id}/dispense`;
  const res = await api.post(url);
  return res.data;
}

export async function rejectOrder(id, notes) {
  const url = notes ? `/api/pharmacy/pharmacy/orders/${id}/reject?notes=${encodeURIComponent(notes)}` : `/api/pharmacy/pharmacy/orders/${id}/reject`;
  const res = await api.post(url);
  return res.data;
}

export async function createPatient(data) {
  const res = await api.post('/api/patients', data);
  return res.data;
}

export async function updatePatient(id, data) {
  const res = await api.put(`/api/patients/${id}`, data);
  return res.data;
}

export async function deletePatient(id) {
  await api.delete(`/api/patients/${id}`);
}

export async function createAppointment(data) {
  const res = await api.post('/api/appointments', data);
  return res.data;
}

export async function createPrescription(data) {
  const res = await api.post('/api/prescriptions', data);
  return res.data;
}

export async function createPharmacyOrder(data) {
  const res = await api.post('/api/pharmacy/pharmacy/orders', data);
  return res.data;
}

export async function payInvoice(id) {
  const res = await api.post(`/api/billing/invoices/${id}/pay`);
  return res.data;
}

export async function createLabReport(data) {
  const res = await api.post('/api/labs/labs/reports', data);
  return res.data;
}

export default api;

