
package com.nexastore.backend.controller;

import com.nexastore.backend.dto.SignupRequest;
import com.nexastore.backend.dto.LoginRequest;
import com.nexastore.backend.dto.AuthResponse;

import com.nexastore.backend.model.User;
import com.nexastore.backend.repository.UserRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthController(
            UserRepository userRepository,
            BCryptPasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ================= SIGNUP =================

    @PostMapping("/signup")
    public ResponseEntity<?> signup(
            @RequestBody SignupRequest request) {

        if (request.getName() == null ||
                request.getEmail() == null ||
                request.getPassword() == null ||
                request.getName().isBlank() ||
                request.getEmail().isBlank() ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("All fields are required");
        }

        if (request.getPassword().length() < 8) {
            return ResponseEntity.badRequest()
                    .body("Password must contain at least 8 characters");
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest()
                    .body("Email already registered");
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        userRepository.save(user);

        return ResponseEntity.ok(
                new AuthResponse(
                        "Account created successfully!",
                        user.getName(),
                        user.getEmail()
                )
        );
    }

    // ================= LOGIN =================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        if (request.getEmail() == null ||
                request.getPassword() == null ||
                request.getEmail().isBlank() ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("Email and password are required");
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        // Find user in MySQL
        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            System.out.println("LOGIN DEBUG: User not found");
            return ResponseEntity.status(401)
                    .body("Invalid email or password");
        }

        // Verify BCrypt password
        boolean passwordMatches = passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        );

        System.out.println("LOGIN DEBUG: User found");
        System.out.println(
                "LOGIN DEBUG: Password matches = " + passwordMatches
        );

        if (!passwordMatches) {
            return ResponseEntity.status(401)
                    .body("Invalid email or password");
        }

        // Login successful
        return ResponseEntity.ok(
                new AuthResponse(
                        "Login successful!",
                        user.getName(),
                        user.getEmail()
                )
        );
    }
}
