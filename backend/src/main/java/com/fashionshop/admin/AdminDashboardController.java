package com.fashionshop.admin;

import com.fashionshop.catalog.ProductService;
import com.fashionshop.order.Order;
import com.fashionshop.order.OrderService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {
    private final OrderService orderService;
    private final ProductService productService;

    public AdminDashboardController(OrderService orderService, ProductService productService) {
        this.orderService = orderService;
        this.productService = productService;
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalOrders = orderService.countOrders();
        BigDecimal totalRevenue = orderService.calculateTotalRevenue();
        long totalProducts = productService.count();
        
        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", totalRevenue);
        stats.put("products", totalProducts);
        
        return stats;
    }

    @GetMapping("/revenue-chart")
    public List<Map<String, Object>> getRevenueChartData() {
        List<Order> orders = orderService.findAll();
        
        // Group orders by date and calculate daily revenue
        Map<LocalDate, BigDecimal> dailyRevenue = orders.stream()
            .collect(Collectors.groupingBy(
                order -> order.getCreatedAt().atZone(ZoneId.systemDefault()).toLocalDate(),
                Collectors.reducing(
                    BigDecimal.ZERO,
                    Order::getGrandTotal,
                    BigDecimal::add
                )
            ));
        
        // Convert to chart data format
        return dailyRevenue.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(entry -> {
                Map<String, Object> dataPoint = new HashMap<>();
                dataPoint.put("date", entry.getKey().toString());
                dataPoint.put("revenue", entry.getValue());
                return dataPoint;
            })
            .collect(Collectors.toList());
    }

    @GetMapping("/orders-chart")
    public List<Map<String, Object>> getOrdersChartData() {
        List<Order> orders = orderService.findAll();
        
        // Group orders by date and count daily orders
        Map<LocalDate, Long> dailyOrders = orders.stream()
            .collect(Collectors.groupingBy(
                order -> order.getCreatedAt().atZone(ZoneId.systemDefault()).toLocalDate(),
                Collectors.counting()
            ));
        
        // Convert to chart data format
        return dailyOrders.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(entry -> {
                Map<String, Object> dataPoint = new HashMap<>();
                dataPoint.put("date", entry.getKey().toString());
                dataPoint.put("orders", entry.getValue());
                return dataPoint;
            })
            .collect(Collectors.toList());
    }

    @GetMapping("/payment-methods")
    public List<Map<String, Object>> getPaymentMethodsData() {
        List<Order> orders = orderService.findAll();
        
        // Group orders by payment method
        Map<String, Long> paymentMethods = orders.stream()
            .collect(Collectors.groupingBy(
                order -> order.getPaymentMethod() != null ? order.getPaymentMethod() : "Unknown",
                Collectors.counting()
            ));
        
        // Convert to chart data format
        return paymentMethods.entrySet().stream()
            .map(entry -> {
                Map<String, Object> dataPoint = new HashMap<>();
                dataPoint.put("method", entry.getKey());
                dataPoint.put("count", entry.getValue());
                return dataPoint;
            })
            .collect(Collectors.toList());
    }

    @GetMapping("/order-statuses")
    public List<Map<String, Object>> getOrderStatusesData() {
        List<Order> orders = orderService.findAll();
        
        // Group orders by status
        Map<String, Long> statuses = orders.stream()
            .collect(Collectors.groupingBy(
                Order::getStatus,
                Collectors.counting()
            ));
        
        // Convert to chart data format
        return statuses.entrySet().stream()
            .map(entry -> {
                Map<String, Object> dataPoint = new HashMap<>();
                dataPoint.put("status", entry.getKey());
                dataPoint.put("count", entry.getValue());
                return dataPoint;
            })
            .collect(Collectors.toList());
    }
}
