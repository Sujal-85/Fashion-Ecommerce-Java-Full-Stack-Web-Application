package com.fashionshop.catalog;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/products/import")
public class ProductImportController {
    private final ProductService productService;

    public ProductImportController(ProductService productService) {
        this.productService = productService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<ImportResult> importCsv(@RequestPart("file") MultipartFile file,
                                                  @RequestParam(required = false, defaultValue = "men") String categoryId,
                                                  @RequestParam(required = false, defaultValue = "Meesho") String brand) throws Exception {
        List<String> errors = new ArrayList<>();
        int created = 0;
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            int lineNo = 0;
            while ((line = reader.readLine()) != null) {
                lineNo++;
                if (lineNo == 1) continue; // header
                String[] cols = splitCsv(line);
                if (cols.length < 7) {
                    errors.add("Line " + lineNo + ": not enough columns");
                    continue;
                }
                String title = cols[1].trim();
                String priceStr = cols[2].trim();
                String ratingStr = cols[3].trim();
                String reviewCountStr = cols[4].trim();
                String link = cols[5].trim();
                String image = cols[6].trim();

                if (title.isEmpty()) { errors.add("Line " + lineNo + ": empty title"); continue; }
                BigDecimal price = new BigDecimal(priceStr);

                Product p = Product.builder()
                        .title(title)
                        .slug(slugify(title) + "-" + System.nanoTime())
                        .brand(brand)
                        .price(price)
                        .ratingAvg(new BigDecimal(ratingStr))
                        .ratingCount(Integer.parseInt(reviewCountStr))
                        .categoryId(categoryId)
                        .description(link)
                        .build();
                p.getImageUrls().add(image);
                productService.save(p);
                created++;
            }
        }
        return ResponseEntity.ok(new ImportResult(created, errors));
    }

    public record ImportResult(int created, List<String> errors) {}

    private static String slugify(String input) {
        String nowhitespace = input.trim().replaceAll("\\s+", "-");
        String normalized = Normalizer.normalize(nowhitespace, Normalizer.Form.NFD);
        return normalized.replaceAll("[^a-zA-Z0-9-]", "").toLowerCase();
    }

    private static String[] splitCsv(String line) {
        // Very simple CSV splitter for this dataset (no escaped commas in values)
        return line.split(",");
    }

    // JSON import: accepts an array of simple product objects
    public record JsonProduct(
            String title,
            String slug,
            String brand,
            java.math.BigDecimal price,
            String description,
            String categoryId,
            List<String> imageUrls,
            List<String> tags
    ) {}

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/json", consumes = {"application/json"})
    public ResponseEntity<ImportResult> importJson(@RequestBody List<JsonProduct> items) {
        List<String> errors = new ArrayList<>();
        int created = 0;
        for (int i = 0; i < items.size(); i++) {
            JsonProduct jp = items.get(i);
            if (jp.title == null || jp.title.isBlank()) {
                errors.add("Item " + (i + 1) + ": title is required");
                continue;
            }
            try {
                Product p = Product.builder()
                        .title(jp.title)
                        .slug(jp.slug != null && !jp.slug.isBlank() ? jp.slug : slugify(jp.title) + "-" + System.nanoTime())
                        .brand(jp.brand)
                        .price(jp.price != null ? jp.price : java.math.BigDecimal.ZERO)
                        .description(jp.description)
                        .categoryId(jp.categoryId)
                        .build();
                if (jp.imageUrls != null) p.getImageUrls().addAll(jp.imageUrls);
                if (jp.tags != null) p.getTags().addAll(jp.tags);
                productService.save(p);
                created++;
            } catch (Exception e) {
                errors.add("Item " + (i + 1) + ": " + e.getMessage());
            }
        }
        return ResponseEntity.ok(new ImportResult(created, errors));
    }
}



