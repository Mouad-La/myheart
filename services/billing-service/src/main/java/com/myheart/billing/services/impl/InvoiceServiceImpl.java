package com.myheart.billing.services.impl;

import com.myheart.billing.dto.InvoiceDto;
import com.myheart.billing.entities.Invoice;
import com.myheart.billing.repositories.InvoiceRepository;
import com.myheart.billing.services.InvoiceService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.NoSuchElementException;

@Service
@Transactional
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceServiceImpl(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    @Override
    public InvoiceDto create(InvoiceDto dto) {
        Invoice invoice = toEntity(dto);
        if (invoice.getStatus() == null) {
            invoice.setStatus("PENDING");
        }
        Invoice saved = invoiceRepository.save(invoice);
        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<InvoiceDto> findAll(Pageable pageable) {
        return invoiceRepository.findAll(pageable).map(this::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<InvoiceDto> findByPatientId(Long patientId, Pageable pageable) {
        return invoiceRepository.findByPatientId(patientId, pageable).map(this::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public InvoiceDto findById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Invoice not found with id " + id));
        return toDto(invoice);
    }

    @Override
    public InvoiceDto markPaid(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Invoice not found with id " + id));
        invoice.setStatus("PAID");
        invoice.setPaidAt(OffsetDateTime.now());
        Invoice saved = invoiceRepository.save(invoice);
        return toDto(saved);
    }

    private InvoiceDto toDto(Invoice invoice) {
        InvoiceDto dto = new InvoiceDto();
        dto.setId(invoice.getId());
        dto.setAppointmentId(invoice.getAppointmentId());
        dto.setPatientId(invoice.getPatientId());
        dto.setAmount(invoice.getAmount());
        dto.setStatus(invoice.getStatus());
        dto.setCreatedAt(invoice.getCreatedAt());
        dto.setPaidAt(invoice.getPaidAt());
        return dto;
    }

    private Invoice toEntity(InvoiceDto dto) {
        Invoice invoice = new Invoice();
        invoice.setId(dto.getId());
        invoice.setAppointmentId(dto.getAppointmentId());
        invoice.setPatientId(dto.getPatientId());
        invoice.setAmount(dto.getAmount());
        invoice.setStatus(dto.getStatus());
        invoice.setCreatedAt(dto.getCreatedAt());
        invoice.setPaidAt(dto.getPaidAt());
        return invoice;
    }
}

