package com.myheart.pharmacy.services;

import com.myheart.pharmacy.dto.PharmacyOrderDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PharmacyOrderService {

    PharmacyOrderDto create(PharmacyOrderDto dto);

    Page<PharmacyOrderDto> findAll(Pageable pageable);

    PharmacyOrderDto findById(Long id);

    PharmacyOrderDto dispense(Long id, String notes);

    PharmacyOrderDto reject(Long id, String notes);
}

