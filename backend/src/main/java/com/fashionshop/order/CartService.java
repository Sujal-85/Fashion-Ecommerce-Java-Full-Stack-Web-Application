package com.fashionshop.order;

import com.fashionshop.catalog.Product;
import com.fashionshop.catalog.ProductRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class CartService {
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public CartService(CartRepository cartRepository, ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }

    public Cart getOrCreateCart(String userEmail) {
        return cartRepository.findByUserEmail(userEmail)
            .orElseGet(() -> cartRepository.save(Cart.builder().userEmail(userEmail).build()));
    }

    public Cart addItem(String userEmail, String productId, int quantity, String selectedSize, String selectedColor) {
        Cart cart = getOrCreateCart(userEmail);
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));

        var existing = cart.getItems().stream()
            .filter(i -> i.getProductId().equals(productId))
            .findFirst();

        if (existing.isPresent()) {
            existing.get().setQuantity(existing.get().getQuantity() + quantity);
        } else {
            cart.getItems().add(CartItem.builder()
                .productId(product.getId())
                .title(product.getTitle())
                .imageUrl(product.getImageUrls() != null && !product.getImageUrls().isEmpty() 
                    ? product.getImageUrls().get(0) : null)
                .selectedSize(selectedSize)
                .selectedColor(selectedColor)
                .quantity(quantity)
                .unitPrice(product.getPrice() != null ? product.getPrice() : BigDecimal.ZERO)
                .build());
        }

        return cartRepository.save(cart);
    }

    public Cart updateQuantity(String userEmail, String productId, int quantity) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
            .orElseThrow(() -> new RuntimeException("Cart not found"));
        
        cart.getItems().forEach(i -> {
            if (i.getProductId().equals(productId)) {
                i.setQuantity(quantity);
            }
        });
        
        return cartRepository.save(cart);
    }

    public Cart removeItem(String userEmail, String productId) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
            .orElseThrow(() -> new RuntimeException("Cart not found"));
        
        cart.getItems().removeIf(i -> i.getProductId().equals(productId));
        
        return cartRepository.save(cart);
    }

    public void clearCart(String userEmail) {
        cartRepository.findByUserEmail(userEmail).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }
}
