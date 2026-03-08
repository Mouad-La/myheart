package com.myheart.prescription.services;

import com.myheart.prescription.dto.PrescriptionDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PrescriptionService {

    PrescriptionDto create(PrescriptionDto dto);

    Page<PrescriptionDto> findAll(Pageable pageable);

    PrescriptionDto findById(Long id);

    List<PrescriptionDto> findByPatientId(Long patientId);
}

