
package com.nexastore.backend.controller;

import com.nexastore.backend.dto.SupportRequest;
import com.nexastore.backend.model.ContactMessage;
import com.nexastore.backend.repository.SupportRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/support")
@CrossOrigin(origins = "*")
public class SupportController {

    private final SupportRepository supportRepository;

    public SupportController(SupportRepository supportRepository) {
        this.supportRepository = supportRepository;
    }

    @PostMapping("/contact")
    public ResponseEntity<?> contactSupport(
            @RequestBody SupportRequest request) {

        if (request.getName() == null ||
                request.getEmail() == null ||
                request.getSubject() == null ||
                request.getMessage() == null ||
                request.getName().isBlank() ||
                request.getEmail().isBlank() ||
                request.getSubject().isBlank() ||
                request.getMessage().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("Please fill in all required fields");
        }

        if (!request.getEmail().matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {

            return ResponseEntity.badRequest()
                    .body("Please enter a valid email address");
        }

        ContactMessage contact = new ContactMessage();

        contact.setName(request.getName().trim());
        contact.setEmail(request.getEmail().trim());
        contact.setOrdernumber(request.getOrdernumber());
        contact.setSubject(request.getSubject().trim());
        contact.setMessage(request.getMessage().trim());

        ContactMessage saved =
                supportRepository.save(contact);

        return ResponseEntity.ok(
                java.util.Map.of(
                        "message", "Your support request was submitted successfully!",
                        "id", saved.getId()
                )
        );
    }
}
