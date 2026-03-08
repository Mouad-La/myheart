// Which nav items each role can see
export const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/patients', label: 'Patients' },
    { to: '/appointments', label: 'Appointments' },
    { to: '/billing', label: 'Billing' },
    { to: '/prescriptions', label: 'Prescriptions' },
    { to: '/labs', label: 'Laboratory' },
    { to: '/pharmacy', label: 'Pharmacy' }
  ],
  DOCTOR: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/patients', label: 'Patients' },
    { to: '/appointments', label: 'Appointments' },
    { to: '/prescriptions', label: 'Prescriptions' },
    { to: '/labs', label: 'Laboratory' }
  ],
  PATIENT: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/profile', label: 'My profile' },
    { to: '/appointments', label: 'My appointments' },
    { to: '/prescriptions', label: 'My prescriptions' },
    { to: '/billing', label: 'My invoices' }
  ],
  PHARMACIST: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/prescriptions', label: 'Prescriptions' },
    { to: '/pharmacy', label: 'Dispense orders' }
  ]
};

export function getNavForRole(role) {
  return NAV_BY_ROLE[role] || NAV_BY_ROLE.ADMIN;
}
