package com.fashionshop.order;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "orders")
public class Order {
    @Id
    private String id;
    private String userEmail;
    private String status; // PLACED, PACKED, SHIPPED, DELIVERED, CANCELLED
    private String paymentMethod; // COD, RAZORPAY, etc.
    private String paymentStatus; // PENDING, PAID, FAILED
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();
    private BigDecimal subtotal;
    private BigDecimal discountTotal;
    private BigDecimal taxTotal;
    private BigDecimal shippingTotal;
    private BigDecimal grandTotal;
    @Builder.Default
    private Instant createdAt = Instant.now();
    private Address shippingAddress;
}


