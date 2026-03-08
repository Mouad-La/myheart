package com.myheart.pharmacy.services.impl;

import com.myheart.pharmacy.dto.PharmacyOrderDto;
import com.myheart.pharmacy.entities.PharmacyOrder;
import com.myheart.pharmacy.repositories.PharmacyOrderRepository;
import com.myheart.pharmacy.services.PharmacyOrderService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.NoSuchElementException;

@Service
@Transactional
public class PharmacyOrderServiceImpl implements PharmacyOrderService {

    private final PharmacyOrderRepository repository;

    public PharmacyOrderServiceImpl(PharmacyOrderRepository repository) {
        this.repository = repository;
    }

    @Override
    public PharmacyOrderDto create(PharmacyOrderDto dto) {
        PharmacyOrder entity = toEntity(dto);
        PharmacyOrder saved = repository.save(entity);
        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PharmacyOrderDto> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(this::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public PharmacyOrderDto findById(Long id) {
        PharmacyOrder entity = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Pharmacy order not found with id " + id));
        return toDto(entity);
    }

    @Override
    public PharmacyOrderDto dispense(Long id, String notes) {
        PharmacyOrder entity = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Pharmacy order not found with id " + id));
        entity.setStatus("DISPENSED");
        entity.setNotes(notes);
        entity.setDispensedAt(OffsetDateTime.now());
        PharmacyOrder saved = repository.save(entity);
        return toDto(saved);
    }

    @Override
    public PharmacyOrderDto reject(Long id, String notes) {
        PharmacyOrder entity = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Pharmacy order not found with id " + id));
        entity.setStatus("REJECTED");
        entity.setNotes(notes);
        PharmacyOrder saved = repository.save(entity);
        return toDto(saved);
    }

    private PharmacyOrderDto toDto(PharmacyOrder entity) {
        PharmacyOrderDto dto = new PharmacyOrderDto();
        dto.setId(entity.getId());
        dto.setPrescriptionId(entity.getPrescriptionId());
        dto.setPatientId(entity.getPatientId());
        dto.setPharmacistId(entity.getPharmacistId());
        dto.setStatus(entity.getStatus());
        dto.setNotes(entity.getNotes());
        dto.setDispensedAt(entity.getDispensedAt());
        return dto;
    }

    private PharmacyOrder toEntity(PharmacyOrderDto dto) {
        PharmacyOrder entity = new PharmacyOrder();
        entity.setId(dto.getId());
        entity.setPrescriptionId(dto.getPrescriptionId());
        entity.setPatientId(dto.getPatientId());
        entity.setPharmacistId(dto.getPharmacistId());
        entity.setStatus(dto.getStatus());
        entity.setNotes(dto.getNotes());
        entity.setDispensedAt(dto.getDispensedAt());
        return entity;
    }
}

