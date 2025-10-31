package com.fashionshop.order;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "wishlists")
public class Wishlist {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userEmail;

    @Builder.Default
    private List<String> productIds = new ArrayList<>();

    @Builder.Default
    private Instant updatedAt = Instant.now();
}





