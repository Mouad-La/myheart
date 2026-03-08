package com.myheart.billing.services;

import com.myheart.billing.dto.InvoiceDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface InvoiceService {

    InvoiceDto create(InvoiceDto dto);

    Page<InvoiceDto> findAll(Pageable pageable);

    Page<InvoiceDto> findByPatientId(Long patientId, Pageable pageable);

    InvoiceDto findById(Long id);

    InvoiceDto markPaid(Long id);
}

