package com.ayushacharjya.exchange.orders.controller;

import com.ayushacharjya.exchange.common.FixedPoint;
import com.ayushacharjya.exchange.orders.dto.OrderResponse;
import com.ayushacharjya.exchange.orders.dto.PlaceOrderRequest;
import com.ayushacharjya.exchange.orders.dto.PlaceOrderResponse;
import com.ayushacharjya.exchange.orders.service.OrderService;
import com.ayushacharjya.exchange.users.service.AuthenticatedUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public PlaceOrderResponse place(@AuthenticationPrincipal AuthenticatedUser user, @Valid @RequestBody PlaceOrderRequest request) {
        UUID id = orderService.place(user.accountId(), request.clientOrderId(), request.instrument(), request.side(),
                FixedPoint.toScaled(request.price()), FixedPoint.toScaled(request.quantity()));
        return new PlaceOrderResponse(id);
    }

    @GetMapping
    public List<OrderResponse> recent(@AuthenticationPrincipal AuthenticatedUser user) {
        return orderService.recent(user.accountId());
    }
}
