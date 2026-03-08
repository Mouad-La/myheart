const bcrypt = require('bcryptjs');

// Demo users. In production, use a proper user service + database.
// patientId/doctorId link demo user to entity id in respective services.
const users = [
  {
    id: 1,
    username: 'admin',
    passwordHash: bcrypt.hashSync('admin123', 8),
    role: 'ADMIN'
  },
  {
    id: 2,
    username: 'doctor',
    passwordHash: bcrypt.hashSync('doctor123', 8),
    role: 'DOCTOR',
    doctorId: 1
  },
  {
    id: 3,
    username: 'patient',
    passwordHash: bcrypt.hashSync('patient123', 8),
    role: 'PATIENT',
    patientId: 1
  },
  {
    id: 4,
    username: 'pharmacist',
    passwordHash: bcrypt.hashSync('pharma123', 8),
    role: 'PHARMACIST',
    pharmacistId: 1
  }
];

function findByUsername(username) {
  return users.find((u) => u.username === username);
}

module.exports = {
  findByUsername
};

