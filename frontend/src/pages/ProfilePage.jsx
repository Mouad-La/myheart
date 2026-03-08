import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getCurrentUser } from '../api';
import { fetchPatient } from '../api';

export default function ProfilePage() {
  const user = getCurrentUser();
  const patientId = user?.patientId;
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (patientId == null) {
      setError('No patient profile linked to your account.');
      return;
    }
    (async () => {
      try {
        const data = await fetchPatient(patientId);
        setPatient(data);
        setError('');
      } catch {
        setError('Could not load your profile. You may need to be registered as a patient first.');
        setPatient(null);
      }
    })();
  }, [patientId]);

  if (error) {
    return (
      <Layout>
        <h2>My profile</h2>
        <div className="card">
          <p>{error}</p>
          <p className="text-muted">Log in as admin, go to Patients, and click &quot;Add patient&quot; to register. The first patient you create gets ID 1; demo user &quot;patient&quot; is linked to that ID.</p>
        </div>
      </Layout>
    );
  }

  if (!patient) {
    return (
      <Layout>
        <h2>My profile</h2>
        <div className="card"><p>Loading…</p></div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h2>My profile</h2>
      <div className="card profile-card">
        <h3>{patient.firstName} {patient.lastName}</h3>
        <dl className="profile-dl">
          <dt>Patient ID</dt>
          <dd>{patient.id}</dd>
          <dt>Medical record number</dt>
          <dd>{patient.medicalRecordNumber || '—'}</dd>
          <dt>Date of birth</dt>
          <dd>{patient.dateOfBirth || '—'}</dd>
          <dt>Gender</dt>
          <dd>{patient.gender || '—'}</dd>
          <dt>Phone</dt>
          <dd>{patient.phone || '—'}</dd>
          <dt>Email</dt>
          <dd>{patient.email || '—'}</dd>
          <dt>Address</dt>
          <dd>{patient.address || '—'}</dd>
        </dl>
      </div>
    </Layout>
  );
}
