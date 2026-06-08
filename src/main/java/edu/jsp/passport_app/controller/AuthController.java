package edu.jsp.passport_app.controller;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import edu.jsp.passport_app.model.User;
import edu.jsp.passport_app.service.AuthService;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    @Autowired
    private AuthService service;


    // ===== REGISTER =====

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody User user) {

        return service.register(user);
    }


    // ===== LOGIN =====

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody User user) {

        return service.login(user);
    }
}