package com.myheart.pharmacy.controllers;

import com.myheart.pharmacy.dto.PharmacyOrderDto;
import com.myheart.pharmacy.services.PharmacyOrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/pharmacy/orders")
public class PharmacyOrderController {

    private final PharmacyOrderService service;

    public PharmacyOrderController(PharmacyOrderService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PharmacyOrderDto> create(@RequestBody @Valid PharmacyOrderDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @GetMapping
    public ResponseEntity<Page<PharmacyOrderDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(service.findAll(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PharmacyOrderDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.findById(id));
    }

    @PostMapping("/{id}/dispense")
    public ResponseEntity<PharmacyOrderDto> dispense(@PathVariable Long id,
                                                     @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(service.dispense(id, notes));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<PharmacyOrderDto> reject(@PathVariable Long id,
                                                   @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(service.reject(id, notes));
    }
}

