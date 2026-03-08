package com.myheart.billing.controllers;

import com.myheart.billing.dto.InvoiceDto;
import com.myheart.billing.services.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping
    public ResponseEntity<InvoiceDto> createInvoice(@RequestBody @Valid InvoiceDto dto) {
        InvoiceDto created = invoiceService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<Page<InvoiceDto>> getInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long patientId) {
        Pageable pageable = PageRequest.of(page, size);
        if (patientId != null) {
            return ResponseEntity.ok(invoiceService.findByPatientId(patientId, pageable));
        }
        return ResponseEntity.ok(invoiceService.findAll(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceDto> getInvoice(@PathVariable Long id) {
        return ResponseEntity.ok(invoiceService.findById(id));
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<InvoiceDto> payInvoice(@PathVariable Long id) {
        return ResponseEntity.ok(invoiceService.markPaid(id));
    }
}

