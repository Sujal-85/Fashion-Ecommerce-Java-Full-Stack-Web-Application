package com.fashionshop.user;

import com.fashionshop.order.Address;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/me")
public class UserController {
    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping
    public ResponseEntity<User> me(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    public record UpdateProfileRequest(String firstName, String lastName, String phone) {}

    @PreAuthorize("isAuthenticated()")
    @PutMapping
    public ResponseEntity<User> update(Authentication auth, @RequestBody UpdateProfileRequest req) {
        return userRepository.findByEmail(auth.getName()).map(u -> {
            if (req.firstName() != null) u.setFirstName(req.firstName());
            if (req.lastName() != null) u.setLastName(req.lastName());
            if (req.phone() != null) u.setPhone(req.phone());
            return ResponseEntity.ok(userRepository.save(u));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/addresses")
    public ResponseEntity<List<Address>> addresses(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).map(u -> ResponseEntity.ok(u.getAddresses()))
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/addresses")
    public ResponseEntity<List<Address>> addAddress(Authentication auth, @RequestBody Address address) {
        return userRepository.findByEmail(auth.getName()).map(u -> {
            u.getAddresses().add(address);
            userRepository.save(u);
            return ResponseEntity.ok(u.getAddresses());
        }).orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/addresses/{index}")
    public ResponseEntity<?> removeAddress(Authentication auth, @PathVariable int index) {
        return userRepository.findByEmail(auth.getName()).map(u -> {
            if (index >= 0 && index < u.getAddresses().size()) {
                u.getAddresses().remove(index);
                userRepository.save(u);
                return ResponseEntity.ok(u.getAddresses());
            }
            return ResponseEntity.badRequest().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}


