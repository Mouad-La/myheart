package com.myheart.prescription.services.impl;

import com.myheart.prescription.dto.PrescriptionDto;
import com.myheart.prescription.entities.Prescription;
import com.myheart.prescription.repositories.PrescriptionRepository;
import com.myheart.prescription.services.PrescriptionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    public PrescriptionServiceImpl(PrescriptionRepository prescriptionRepository) {
        this.prescriptionRepository = prescriptionRepository;
    }

    @Override
    public PrescriptionDto create(PrescriptionDto dto) {
        Prescription entity = toEntity(dto);
        Prescription saved = prescriptionRepository.save(entity);
        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PrescriptionDto> findAll(Pageable pageable) {
        return prescriptionRepository.findAll(pageable).map(this::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public PrescriptionDto findById(Long id) {
        Prescription entity = prescriptionRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Prescription not found with id " + id));
        return toDto(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrescriptionDto> findByPatientId(Long patientId) {
        return prescriptionRepository.findByPatientId(patientId).stream().map(this::toDto).toList();
    }

    private PrescriptionDto toDto(Prescription entity) {
        PrescriptionDto dto = new PrescriptionDto();
        dto.setId(entity.getId());
        dto.setPatientId(entity.getPatientId());
        dto.setDoctorId(entity.getDoctorId());
        dto.setMedication(entity.getMedication());
        dto.setDosage(entity.getDosage());
        dto.setInstructions(entity.getInstructions());
        dto.setStatus(entity.getStatus());
        dto.setIssuedAt(entity.getIssuedAt());
        return dto;
    }

    private Prescription toEntity(PrescriptionDto dto) {
        Prescription entity = new Prescription();
        entity.setId(dto.getId());
        entity.setPatientId(dto.getPatientId());
        entity.setDoctorId(dto.getDoctorId());
        entity.setMedication(dto.getMedication());
        entity.setDosage(dto.getDosage());
        entity.setInstructions(dto.getInstructions());
        entity.setStatus(dto.getStatus());
        entity.setIssuedAt(dto.getIssuedAt());
        return entity;
    }
}

