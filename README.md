## MyHeart – Healthcare Management System

MyHeart is a microservices-based healthcare management platform for hospitals and clinics.  
It manages patients, doctors, appointments, billing, prescriptions, laboratory results, and pharmacy dispensing.

### Architecture Overview

- **Pattern**: Microservices + Database-per-Service
- **Languages**:
  - Java Spring Boot (patient, billing, prescription, pharmacy)
  - Node.js + Express (appointments, API Gateway)
  - Python + FastAPI (laboratory)
  - React (frontend)
- **Databases**:
  - PostgreSQL: transactional services
  - MongoDB: laboratory documents
- **Deployment**: Docker + `docker-compose`

#### Microservices

- **patient-service (Spring Boot, PostgreSQL)**
  - Manages patient registration and demographics.
  - REST:
    - `POST /patients`
    - `GET /patients`
    - `GET /patients/{id}`
    - `PUT /patients/{id}`
    - `DELETE /patients/{id}`

- **appointment-service (Node.js, PostgreSQL)**
  - Schedules appointments and stores doctor references.
  - On `POST /appointments`, automatically calls billing-service to create an invoice.

- **billing-service (Spring Boot, PostgreSQL)**
  - Manages invoices and payment status.
  - REST:
    - `POST /invoices`
    - `GET /invoices`
    - `GET /invoices/{id}`
    - `POST /invoices/{id}/pay`

- **prescription-service (Spring Boot, PostgreSQL)**
  - Doctors create prescriptions and link them to patients.
  - REST:
    - `POST /prescriptions`
    - `GET /prescriptions`
    - `GET /prescriptions/{id}`
    - `GET /prescriptions/patient/{patientId}`

- **lab-service (FastAPI, MongoDB)**
  - Stores lab reports and test results, supports file uploads.
  - Collections: `lab_reports`, `test_results` (indexes on `patient_id`, `report_id`).
  - REST:
    - `POST /labs/reports` (with optional file upload)
    - `GET /labs/reports`
    - `GET /labs/reports/{report_id}`
    - `POST /labs/test-results`
    - `GET /labs/test-results?report_id=...`

- **pharmacy-service (Spring Boot, PostgreSQL)**
  - Validates prescriptions implicitly (by referencing IDs) and manages dispensing.
  - REST:
    - `POST /pharmacy/orders`
    - `GET /pharmacy/orders`
    - `GET /pharmacy/orders/{id}`
    - `POST /pharmacy/orders/{id}/dispense`
    - `POST /pharmacy/orders/{id}/reject`

- **api-gateway (Node.js + Express)**
  - Central entrypoint, authentication, and routing.
  - JWT auth with roles: `ADMIN`, `DOCTOR`, `PATIENT`, `PHARMACIST`.
  - Routes:
    - `POST /auth/login` – returns JWT + user info.
    - `/api/patients` → patient-service
    - `/api/appointments` → appointment-service
    - `/api/billing` → billing-service
    - `/api/prescriptions` → prescription-service
    - `/api/labs` → lab-service
    - `/api/pharmacy` → pharmacy-service

- **frontend (React)**
  - Pages:
    - Login
    - Dashboard
    - Patient management
    - Appointment list
    - Billing view
    - Prescriptions
    - Laboratory results
  - Uses Axios, JWT authentication, and a simple modern dashboard layout.

### Authentication & Authorization

- **Login**
  - `POST /auth/login` with `{ "username": "...", "password": "..." }`
  - Demo users (API Gateway, in-memory):
    - `admin / admin123` → `ADMIN`
    - `doctor / doctor123` → `DOCTOR`
    - `patient / patient123` → `PATIENT`
    - `pharmacist / pharma123` → `PHARMACIST`
- **JWT**
  - Signed with `JWT_SECRET` (configure via environment / docker-compose).
  - Attached by frontend via `Authorization: Bearer <token>`.
- **Role-based access (in API Gateway)**
  - `/api/patients`: `ADMIN`, `DOCTOR`, `PATIENT`
  - `/api/appointments`: `ADMIN`, `DOCTOR`, `PATIENT`
  - `/api/billing`: `ADMIN`
  - `/api/prescriptions`: `ADMIN`, `DOCTOR`
  - `/api/labs`: `ADMIN`, `DOCTOR`
  - `/api/pharmacy`: `ADMIN`, `PHARMACIST`

### Docker & Local Run

#### Prerequisites

- Docker + Docker Compose

#### Start the whole system

From the `myheart-system` directory:

```bash
docker compose up --build
```

This starts:

- PostgreSQL databases for each service
- MongoDB for laboratory
- All backend microservices
- API Gateway on port `8080`
- React frontend served by Nginx on port `3000`

#### Access Points

- **Frontend**: `http://localhost:3000`
- **API Gateway**: `http://localhost:8080`
  - Health: `GET /health`
  - Login: `POST /auth/login`

### Example API Flows

- **Login and fetch patients**
  1. `POST http://localhost:8080/auth/login`
  2. Use returned `accessToken` as `Authorization: Bearer <token>`.
  3. `GET http://localhost:8080/api/patients`

- **Create appointment and auto-generate invoice**
  1. `POST /auth/login` as `doctor`.
  2. `POST /api/appointments` with JSON body:
     ```json
     {
       "patientId": 1,
       "doctorId": 2,
       "scheduledAt": "2026-03-10T09:00:00Z",
       "amount": 120.0
     }
     ```
  3. Billing service is called internally and will create an invoice.

- **Upload lab report**
  - Through API Gateway:
    - `POST /api/labs/labs/reports` with multipart form-data:
      - JSON body for `patient_id`, `doctor_id`, `description`
      - Optional file part

### Database Design (Overview)

- **PostgreSQL tables (per service)**
  - `patient-service`:
    - `patients(id, first_name, last_name, date_of_birth, gender, address, phone, email, medical_record_number)`
  - `appointment-service`:
    - `doctors(id, name, specialty, is_available)`
    - `appointments(id, patient_id, doctor_id, scheduled_at, status, notes, created_at, updated_at)`
  - `billing-service`:
    - `invoices(id, appointment_id, patient_id, amount, status, created_at, paid_at)`
  - `prescription-service`:
    - `prescriptions(id, patient_id, doctor_id, medication, dosage, instructions, status, issued_at)`
  - `pharmacy-service`:
    - `pharmacy_orders(id, prescription_id, patient_id, pharmacist_id, status, notes, dispensed_at)`

- **MongoDB (lab-service)**
  - `lab_reports`:
    - `{ _id, patient_id, doctor_id, description, file_path, created_at }`
    - Index on `patient_id`
  - `test_results`:
    - `{ _id, report_id, test_name, result, unit, reference_range, created_at }`
    - Index on `report_id`

### Project Structure

```text
myheart-system/
  services/
    patient-service/        # Spring Boot + PostgreSQL
    appointment-service/    # Node.js + Express + PostgreSQL
    billing-service/        # Spring Boot + PostgreSQL
    prescription-service/   # Spring Boot + PostgreSQL
    lab-service/            # FastAPI + MongoDB
    pharmacy-service/       # Spring Boot + PostgreSQL
  api-gateway/              # Node.js + Express + JWT + routing
  frontend/                 # React SPA
  docker-compose.yml
  README.md
```

### System Diagram (ASCII)

```text
           +------------------------+
           |      React Frontend    |
           |   http://localhost:3000|
           +-----------+------------+
                       |
                       v
             +---------+----------+
             |      API Gateway   |  (Node.js, JWT auth, routing)
             |   http://:8080     |
             +--+---+---+---+---+-+
                |   |   |   |   |
   /patients ---+   |   |   |   +---- /pharmacy
   /appointments ----+   |   |
   /billing ----------+  |   +-------- /labs
   /prescriptions ------+-+
                |   |   |   |
                v   v   v   v
      patient-service   appointment-service
      billing-service   prescription-service
      pharmacy-service  lab-service (MongoDB)

Each service has its own database:
- PostgreSQL per transactional service
- MongoDB for lab-service
```

### Notes

- This project is intended as a production-style reference:
  - Layered architecture (controllers, services, repositories, DTOs).
  - Centralized authentication and role-based authorization in the API Gateway.
  - Validation, structured error responses, and logging in backend services.
- For real deployments, you should:
  - Harden secrets (no default passwords).
  - Add SSL/TLS termination.
  - Use centralized logging, metrics, and tracing.

