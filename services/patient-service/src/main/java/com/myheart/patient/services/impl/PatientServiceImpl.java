package com.myheart.patient.services.impl;

import com.myheart.patient.dto.PatientDto;
import com.myheart.patient.entities.Patient;
import com.myheart.patient.repositories.PatientRepository;
import com.myheart.patient.services.PatientService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.NoSuchElementException;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private static final Logger log = LoggerFactory.getLogger(PatientServiceImpl.class);

    private final PatientRepository patientRepository;

    public PatientServiceImpl(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Override
    public PatientDto create(PatientDto dto) {
        log.info("Creating patient {}", dto.getMedicalRecordNumber());
        Patient patient = toEntity(dto);
        Patient saved = patientRepository.save(patient);
        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PatientDto> findAll(Pageable pageable) {
        return patientRepository.findAll(pageable).map(this::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDto findById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Patient not found with id " + id));
        return toDto(patient);
    }

    @Override
    public PatientDto update(Long id, PatientDto dto) {
        Patient existing = patientRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Patient not found with id " + id));

        existing.setFirstName(dto.getFirstName());
        existing.setLastName(dto.getLastName());
        existing.setDateOfBirth(dto.getDateOfBirth());
        existing.setGender(dto.getGender());
        existing.setAddress(dto.getAddress());
        existing.setPhone(dto.getPhone());
        existing.setEmail(dto.getEmail());
        existing.setMedicalRecordNumber(dto.getMedicalRecordNumber());

        Patient saved = patientRepository.save(existing);
        return toDto(saved);
    }

    @Override
    public void delete(Long id) {
        if (!patientRepository.existsById(id)) {
            throw new NoSuchElementException("Patient not found with id " + id);
        }
        patientRepository.deleteById(id);
    }

    private PatientDto toDto(Patient patient) {
        PatientDto dto = new PatientDto();
        dto.setId(patient.getId());
        dto.setFirstName(patient.getFirstName());
        dto.setLastName(patient.getLastName());
        dto.setDateOfBirth(patient.getDateOfBirth());
        dto.setGender(patient.getGender());
        dto.setAddress(patient.getAddress());
        dto.setPhone(patient.getPhone());
        dto.setEmail(patient.getEmail());
        dto.setMedicalRecordNumber(patient.getMedicalRecordNumber());
        return dto;
    }

    private Patient toEntity(PatientDto dto) {
        Patient patient = new Patient();
        patient.setId(dto.getId());
        patient.setFirstName(dto.getFirstName());
        patient.setLastName(dto.getLastName());
        patient.setDateOfBirth(dto.getDateOfBirth());
        patient.setGender(dto.getGender());
        patient.setAddress(dto.getAddress());
        patient.setPhone(dto.getPhone());
        patient.setEmail(dto.getEmail());
        patient.setMedicalRecordNumber(dto.getMedicalRecordNumber());
        return patient;
    }
}

