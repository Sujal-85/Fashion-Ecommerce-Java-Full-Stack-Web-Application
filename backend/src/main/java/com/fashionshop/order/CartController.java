package com.fashionshop.order;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public Cart getCart(Authentication auth) {
        String email = auth.getName();
        return cartService.getOrCreateCart(email);
    }

    @PostMapping("/items")
    public Cart addItem(Authentication auth, @RequestBody AddItemRequest req) {
        String email = auth.getName();
        return cartService.addItem(email, req.productId(), req.quantity(), req.selectedSize(), req.selectedColor());
    }

    @PatchMapping("/items/{productId}")
    public Cart updateQty(Authentication auth, @PathVariable String productId, @RequestBody Map<String, Integer> body) {
        int qty = body.getOrDefault("quantity", 1);
        String email = auth.getName();
        return cartService.updateQuantity(email, productId, qty);
    }

    @DeleteMapping("/items/{productId}")
    public Cart removeItem(Authentication auth, @PathVariable String productId) {
        String email = auth.getName();
        return cartService.removeItem(email, productId);
    }

    public record AddItemRequest(String productId, int quantity, String selectedSize, String selectedColor) {}
}





