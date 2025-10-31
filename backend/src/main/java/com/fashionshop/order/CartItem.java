package com.fashionshop.order;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItem {
    private String productId;
    private String title;
    private String imageUrl;
    private String selectedSize;
    private String selectedColor;
    private int quantity;
    private BigDecimal unitPrice;
}





