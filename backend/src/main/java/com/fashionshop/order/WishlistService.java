package com.fashionshop.order;

import com.fashionshop.catalog.Product;
import com.fashionshop.catalog.ProductRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;

@Service
public class WishlistService {
    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;

    public WishlistService(WishlistRepository wishlistRepository, ProductRepository productRepository) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
    }

    public Wishlist getOrCreateWishlist(String userEmail) {
        return wishlistRepository.findByUserEmail(userEmail)
            .orElseGet(() -> wishlistRepository.save(
                Wishlist.builder()
                    .userEmail(userEmail)
                    .productIds(new ArrayList<>())
                    .updatedAt(Instant.now())
                    .build()
            ));
    }

    public Wishlist addProduct(String userEmail, String productId) {
        // Verify product exists
        productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));

        Wishlist wishlist = getOrCreateWishlist(userEmail);
        
        if (!wishlist.getProductIds().contains(productId)) {
            wishlist.getProductIds().add(productId);
            wishlist.setUpdatedAt(Instant.now());
        }
        
        return wishlistRepository.save(wishlist);
    }

    public Wishlist removeProduct(String userEmail, String productId) {
        Wishlist wishlist = wishlistRepository.findByUserEmail(userEmail)
            .orElseThrow(() -> new RuntimeException("Wishlist not found"));
        
        wishlist.getProductIds().remove(productId);
        wishlist.setUpdatedAt(Instant.now());
        
        return wishlistRepository.save(wishlist);
    }

    public void clearWishlist(String userEmail) {
        wishlistRepository.findByUserEmail(userEmail).ifPresent(wishlist -> {
            wishlist.getProductIds().clear();
            wishlist.setUpdatedAt(Instant.now());
            wishlistRepository.save(wishlist);
        });
    }
}
