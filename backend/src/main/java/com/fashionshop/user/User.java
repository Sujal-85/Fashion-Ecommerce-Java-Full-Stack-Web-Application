package com.fashionshop.user;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import com.fashionshop.order.Address;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "users")
public class User {
    @Id
    private String id;

    private String email;
    private String passwordHash;
    private String firstName;
    private String lastName;
    private String phone;
    @Builder.Default
    private boolean enabled = true;
    @Builder.Default
    private boolean emailVerified = false;
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Builder.Default
    private List<String> roles = new ArrayList<>(); // e.g., ["ADMIN", "CUSTOMER"]

    @Builder.Default
    private List<Address> addresses = new ArrayList<>();
}


