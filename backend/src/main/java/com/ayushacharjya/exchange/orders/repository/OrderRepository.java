package com.ayushacharjya.exchange.orders.repository;

import com.ayushacharjya.exchange.orders.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    Optional<Order> findByAccountIdAndClientOrderId(UUID accountId, UUID clientOrderId);
    List<Order> findTop100ByAccountIdOrderByCreatedAtDesc(UUID accountId);
}
