package com.myheart.patient.services;

import com.myheart.patient.dto.PatientDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PatientService {

    PatientDto create(PatientDto dto);

    Page<PatientDto> findAll(Pageable pageable);

    PatientDto findById(Long id);

    PatientDto update(Long id, PatientDto dto);

    void delete(Long id);
}

