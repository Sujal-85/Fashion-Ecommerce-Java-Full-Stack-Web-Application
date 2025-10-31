package com.fashionshop.auth;

import com.fashionshop.security.JwtService;
import com.fashionshop.user.User;
import com.fashionshop.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already registered"));
        }
        User user = User.builder()
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .firstName(request.firstName())
                .lastName(request.lastName())
                .enabled(true)
                .emailVerified(false)
                .build();
        user.getRoles().add("CUSTOMER");
        userRepository.save(user);
        String token = jwtService.generateToken(user.getEmail(), Map.of("roles", List.of("CUSTOMER")));
        return ResponseEntity.ok(new AuthResponse(token));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        var userOpt = userRepository.findByEmail(request.email());
        if (userOpt.isEmpty()) return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        User user = userOpt.get();
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash()))
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        var roles = user.getRoles();
        String token = jwtService.generateToken(user.getEmail(), Map.of("roles", roles));
        return ResponseEntity.ok(new AuthResponse(token));
    }

    public record RegisterRequest(@Email String email, @NotBlank String password, String firstName, String lastName) {}
    public record LoginRequest(@Email String email, @NotBlank String password) {}
    public record AuthResponse(String token) {}
}


