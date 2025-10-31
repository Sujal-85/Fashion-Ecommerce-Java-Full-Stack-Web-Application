package com.fashionshop.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public Page<Order> list(Authentication auth, @RequestParam Optional<Integer> page, @RequestParam Optional<Integer> size) {
        var p = page.orElse(0);
        var s = size.orElse(10);
        return orderService.findByUserEmail(auth.getName(), PageRequest.of(p, s));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> get(Authentication auth, @PathVariable String id) {
        return orderService.findById(id)
                .filter(o -> o.getUserEmail().equals(auth.getName()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(Authentication auth, @RequestBody CheckoutRequest req) {
        try {
            Order order = orderService.createOrder(auth.getName(), req.address());
            // Set payment method if provided
            if (req.paymentMethod() != null && !req.paymentMethod().isEmpty()) {
                order.setPaymentMethod(req.paymentMethod());
                order.setPaymentStatus("PENDING");
                orderService.save(order);
            }
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    public record CheckoutRequest(Address address, String paymentMethod) {}
    public record ErrorResponse(String message) {}

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable String id, @RequestBody StatusRequest req) {
        try {
            Order order = orderService.updateStatus(id, req.status());
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    public record StatusRequest(String status) {}
}





