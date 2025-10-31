package com.fashionshop.admin;

import com.fashionshop.order.Order;
import com.fashionshop.order.OrderService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {
    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public Page<Order> listAll(
            @RequestParam Optional<Integer> page,
            @RequestParam Optional<Integer> size
    ) {
        int p = page.orElse(0);
        int s = size.orElse(20);
        return orderService.findAll(PageRequest.of(p, s, Sort.by("createdAt").descending()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> get(@PathVariable String id) {
        return orderService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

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
