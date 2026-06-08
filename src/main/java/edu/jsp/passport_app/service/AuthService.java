package edu.jsp.passport_app.service;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import edu.jsp.passport_app.model.User;
import edu.jsp.passport_app.repository.UserRepository;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    @Autowired
    private UserRepository repo;

    
    // ===== REGISTER =====

    public Map<String, Object> register(User user) {
        Map<String, Object> response = new HashMap<>();
        User existingUser = repo.findByEmail(user.getEmail());

        if (existingUser != null) {
            response.put("status", "error");
            response.put("message", "Email Already Exists");
            return response;
        }

        // Auto-assign ADMIN role for admin emails
        if (user.getEmail() != null && (user.getEmail().toLowerCase().endsWith("@passport.gov") || user.getEmail().toLowerCase().contains("admin"))) {
            user.setRole("ADMIN");
        } else {
            user.setRole("USER");
        }

        User savedUser = repo.save(user);
        
        response.put("status", "success");
        response.put("message", "Registration Successful");
        
        // Return user details without password
        Map<String, Object> userDetails = new HashMap<>();
        userDetails.put("id", savedUser.getId());
        userDetails.put("name", savedUser.getName());
        userDetails.put("email", savedUser.getEmail());
        userDetails.put("role", savedUser.getRole());
        response.put("user", userDetails);
        
        return response;
    }


    // ===== LOGIN =====

    public Map<String, Object> login(User user) {
        Map<String, Object> response = new HashMap<>();
        User existingUser = repo.findByEmail(user.getEmail());

        if (existingUser == null) {
            response.put("status", "error");
            response.put("message", "User Not Found");
            return response;
        }

        if (existingUser.getPassword().equals(user.getPassword())) {
            response.put("status", "success");
            response.put("message", "Login Successful");
            
            // Return user details without password
            Map<String, Object> userDetails = new HashMap<>();
            userDetails.put("id", existingUser.getId());
            userDetails.put("name", existingUser.getName());
            userDetails.put("email", existingUser.getEmail());
            userDetails.put("role", existingUser.getRole());
            response.put("user", userDetails);
            
            return response;
        }

        response.put("status", "error");
        response.put("message", "Invalid Password");
        return response;
    }
}