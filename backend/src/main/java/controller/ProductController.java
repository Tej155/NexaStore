
package com.nexastore.backend.controller;

import com.nexastore.backend.model.Product;
import com.nexastore.backend.repository.ProductRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Get all products
    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Add one product
    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        return productRepository.save(product);
    }

    // Add multiple products
    @PostMapping("/bulk")
    public List<Product> addMultipleProducts(
            @RequestBody List<Product> products) {

        return productRepository.saveAll(products);
    }
}
