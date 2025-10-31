package com.fashionshop.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Optional;

@RestController
@RequestMapping("/api/products/{productId}/reviews")
public class ReviewController {
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    public ReviewController(ReviewRepository reviewRepository, ProductRepository productRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
    }

    @GetMapping
    public Page<Review> list(@PathVariable String productId,
                             @RequestParam Optional<Integer> page,
                             @RequestParam Optional<Integer> size) {
        Pageable pageable = PageRequest.of(page.orElse(0), size.orElse(10));
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable);
    }

    public record CreateReviewRequest(int rating, String comment) {}

    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public ResponseEntity<Review> create(@PathVariable String productId,
                                         @RequestBody CreateReviewRequest req,
                                         Authentication auth) {
        return productRepository.findById(productId).map(product -> {
            int rating = Math.max(1, Math.min(5, req.rating()));
            Review saved = reviewRepository.save(Review.builder()
                    .productId(productId)
                    .userEmail(auth.getName())
                    .rating(rating)
                    .comment(req.comment())
                    .build());

            // update aggregate rating
            Integer count = product.getRatingCount() == null ? 0 : product.getRatingCount();
            BigDecimal avg = product.getRatingAvg() == null ? BigDecimal.ZERO : product.getRatingAvg();
            BigDecimal total = avg.multiply(BigDecimal.valueOf(count)).add(BigDecimal.valueOf(rating));
            int newCount = count + 1;
            BigDecimal newAvg = total.divide(BigDecimal.valueOf(newCount), 2, java.math.RoundingMode.HALF_UP);
            product.setRatingCount(newCount);
            product.setRatingAvg(newAvg);
            productRepository.save(product);

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }
}





