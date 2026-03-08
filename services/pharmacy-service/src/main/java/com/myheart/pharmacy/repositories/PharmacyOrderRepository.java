package com.myheart.pharmacy.repositories;

import com.myheart.pharmacy.entities.PharmacyOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PharmacyOrderRepository extends JpaRepository<PharmacyOrder, Long> {
}

