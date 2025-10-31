package com.fashionshop.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final MongoTemplate mongoTemplate;

    public ProductService(ProductRepository productRepository, MongoTemplate mongoTemplate) {
        this.productRepository = productRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public Page<Product> findAll(Pageable pageable, Optional<String> categoryId, Optional<String> q,
                                   Optional<String> brand, Optional<String> color,
                                   Optional<BigDecimal> minPrice, Optional<BigDecimal> maxPrice,
                                   Optional<String> tag) {
        // Simple cases
        if (q.isPresent() && brand.isEmpty() && color.isEmpty() && minPrice.isEmpty() && maxPrice.isEmpty() && tag.isEmpty() && categoryId.isEmpty()) {
            return productRepository.findByTitleContainingIgnoreCase(q.get(), pageable);
        }
        if (categoryId.isPresent() && q.isEmpty() && brand.isEmpty() && color.isEmpty() && minPrice.isEmpty() && maxPrice.isEmpty() && tag.isEmpty()) {
            return productRepository.findByCategoryId(categoryId.get(), pageable);
        }

        // Complex filtering
        Query query = new Query().with(pageable);
        List<Criteria> andCriteria = new ArrayList<>();
        
        q.ifPresent(text -> andCriteria.add(Criteria.where("title").regex(text, "i")));
        categoryId.ifPresent(cid -> andCriteria.add(Criteria.where("categoryId").is(cid)));
        brand.ifPresent(b -> andCriteria.add(Criteria.where("brand").regex("^" + java.util.regex.Pattern.quote(b) + "$", "i")));
        color.ifPresent(c -> andCriteria.add(Criteria.where("color").regex("^" + java.util.regex.Pattern.quote(c) + "$", "i")));
        
        if (minPrice.isPresent() || maxPrice.isPresent()) {
            Criteria priceC = Criteria.where("price");
            if (minPrice.isPresent()) priceC = priceC.gte(minPrice.get());
            if (maxPrice.isPresent()) priceC = priceC.lte(maxPrice.get());
            andCriteria.add(priceC);
        }
        
        tag.ifPresent(t -> andCriteria.add(Criteria.where("tags").in(t)));

        if (!andCriteria.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(andCriteria.toArray(new Criteria[0])));
        }

        List<Product> products = mongoTemplate.find(query, Product.class);
        return PageableExecutionUtils.getPage(products, pageable, 
            () -> mongoTemplate.count(Query.of(query).limit(-1).skip(-1), Product.class));
    }

    public Optional<Product> findById(String id) {
        return productRepository.findById(id);
    }

    public Product save(Product product) {
        if (product.getCreatedAt() == null) {
            product.setCreatedAt(Instant.now());
        }
        return productRepository.save(product);
    }

    public Product update(String id, Product updated) {
        Product existing = productRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        updated.setId(existing.getId());
        updated.setCreatedAt(existing.getCreatedAt());
        return productRepository.save(updated);
    }

    public void deleteById(String id) {
        productRepository.deleteById(id);
    }

    public boolean existsById(String id) {
        return productRepository.existsById(id);
    }

    public List<Product> saveAll(List<Product> products) {
        return productRepository.saveAll(products);
    }

    public long count() {
        return productRepository.count();
    }
}
