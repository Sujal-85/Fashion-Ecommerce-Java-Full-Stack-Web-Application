package com.fashionshop.admin;

import com.fashionshop.user.User;
import com.fashionshop.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class AdminUserController {
    private final UserRepository userRepository;

    public AdminUserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public Page<User> listUsers(
            @RequestParam Optional<Integer> page,
            @RequestParam Optional<Integer> size
    ) {
        int p = page.orElse(0);
        int s = size.orElse(20);
        return userRepository.findAll(PageRequest.of(p, s, Sort.by("createdAt").descending()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable String id) {
        return userRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
