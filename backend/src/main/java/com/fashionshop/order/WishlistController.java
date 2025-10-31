package com.fashionshop.order;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping
    public Wishlist get(Authentication auth) {
        return wishlistService.getOrCreateWishlist(auth.getName());
    }

    public record ToggleRequest(String productId) {}

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/toggle")
    public ResponseEntity<Wishlist> toggle(@RequestBody ToggleRequest req, Authentication auth) {
        Wishlist wl = wishlistService.getOrCreateWishlist(auth.getName());
        if (wl.getProductIds().contains(req.productId())) {
            return ResponseEntity.ok(wishlistService.removeProduct(auth.getName(), req.productId()));
        } else {
            return ResponseEntity.ok(wishlistService.addProduct(auth.getName(), req.productId()));
        }
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/add")
    public ResponseEntity<Wishlist> add(@RequestBody ToggleRequest req, Authentication auth) {
        return ResponseEntity.ok(wishlistService.addProduct(auth.getName(), req.productId()));
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/remove")
    public ResponseEntity<Wishlist> remove(@RequestBody ToggleRequest req, Authentication auth) {
        return ResponseEntity.ok(wishlistService.removeProduct(auth.getName(), req.productId()));
    }
}





