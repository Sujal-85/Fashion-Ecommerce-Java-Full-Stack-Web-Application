package com.fashionshop.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    public OrderService(OrderRepository orderRepository, CartRepository cartRepository) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
    }

    public Page<Order> findByUserEmail(String email, Pageable pageable) {
        return orderRepository.findByUserEmail(email, pageable);
    }

    public Page<Order> findAll(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    public Optional<Order> findById(String id) {
        return orderRepository.findById(id);
    }

    public Order save(Order order) {
        return orderRepository.save(order);
    }

    public Order createOrder(String userEmail, Address shippingAddress) {
        System.out.println("Creating order for user: " + userEmail);
        
        Cart cart = cartRepository.findByUserEmail(userEmail)
            .orElseThrow(() -> {
                System.err.println("Cart not found for user: " + userEmail);
                return new RuntimeException("Cart not found. Please add items to cart first.");
            });
        
        System.out.println("Cart found with " + cart.getItems().size() + " items");
        
        if (cart.getItems().isEmpty()) {
            System.err.println("Cart is empty for user: " + userEmail);
            throw new RuntimeException("Cart is empty. Please add items before checkout.");
        }

        Order order = Order.builder()
            .userEmail(userEmail)
            .status("PLACED")
            .items(cart.getItems().stream().map(i -> OrderItem.builder()
                .productId(i.getProductId())
                .titleSnapshot(i.getTitle())
                .imageUrl(i.getImageUrl())
                .selectedSize(i.getSelectedSize())
                .selectedColor(i.getSelectedColor())
                .quantity(i.getQuantity())
                .unitPrice(i.getUnitPrice())
                .build()).toList())
            .shippingAddress(shippingAddress)
            .build();

        // Calculate totals
        order.setSubtotal(cart.getSubtotal());
        order.setDiscountTotal(BigDecimal.ZERO);
        order.setTaxTotal(order.getSubtotal().multiply(new BigDecimal("0.1")));
        order.setShippingTotal(BigDecimal.ZERO);
        order.setGrandTotal(order.getSubtotal().add(order.getTaxTotal()).add(order.getShippingTotal()));

        Order savedOrder = orderRepository.save(order);

        // Clear cart
        cart.getItems().clear();
        cartRepository.save(cart);

        return savedOrder;
    }

    public Order updateStatus(String orderId, String status) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        return orderRepository.save(order);
    }

    public long countOrders() {
        return orderRepository.count();
    }

    public BigDecimal calculateTotalRevenue() {
        return orderRepository.findAll().stream()
            .map(Order::getGrandTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
