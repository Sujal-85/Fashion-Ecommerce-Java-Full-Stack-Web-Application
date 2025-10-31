package com.fashionshop.bootstrap;

import com.fashionshop.catalog.Category;
import com.fashionshop.catalog.CategoryRepository;
import com.fashionshop.user.User;
import com.fashionshop.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initData(UserRepository userRepo, PasswordEncoder encoder, CategoryRepository categoryRepository) {
        return args -> {
            userRepo.findByEmail("admin@shop.local").orElseGet(() -> {
                User admin = User.builder()
                        .email("admin@shop.local")
                        .passwordHash(encoder.encode("Admin@123"))
                        .firstName("Admin")
                        .lastName("User")
                        .enabled(true)
                        .emailVerified(true)
                        .build();
                admin.getRoles().add("ADMIN");
                return userRepo.save(admin);
            });

            if (categoryRepository.count() == 0) {
                categoryRepository.save(Category.builder().name("Men").slug("men").build());
                categoryRepository.save(Category.builder().name("Women").slug("women").build());
                categoryRepository.save(Category.builder().name("Kids").slug("kids").build());
                categoryRepository.save(Category.builder().name("Accessories").slug("accessories").build());
            }
        };
    }
}


