package com.fashionshop.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final ProductService productService;
    private final CategoryRepository categoryRepository;

    public ProductController(ProductService productService, CategoryRepository categoryRepository) {
        this.productService = productService;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/products")
    public Page<Product> list(
            @RequestParam Optional<Integer> page,
            @RequestParam Optional<Integer> size,
            @RequestParam Optional<String> sort,
            @RequestParam Optional<String> categoryId,
            @RequestParam Optional<String> q,
            @RequestParam Optional<String> brand,
            @RequestParam Optional<String> color,
            @RequestParam Optional<BigDecimal> minPrice,
            @RequestParam Optional<BigDecimal> maxPrice,
            @RequestParam Optional<String> tag
    ) {
        int p = page.orElse(0);
        int s = size.orElse(12);
        Sort sortObj = Sort.by(sort.map(Sort.Order::by).orElse(Sort.Order.by("createdAt").with(Sort.Direction.DESC)));
        Pageable pageable = PageRequest.of(p, s, sortObj);
        return productService.findAll(pageable, categoryId, q, brand, color, minPrice, maxPrice, tag);
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<Product> get(@PathVariable String id) {
        return productService.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/products")
    public Product create(@RequestBody Product product) {
        return productService.save(product);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/products/{id}")
    public ResponseEntity<Product> update(@PathVariable String id, @RequestBody Product updated) {
        try {
            return ResponseEntity.ok(productService.update(id, updated));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (!productService.existsById(id)) return ResponseEntity.notFound().build();
        productService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/categories")
    public Iterable<Category> categories() {
        return categoryRepository.findAll();
    }
}


