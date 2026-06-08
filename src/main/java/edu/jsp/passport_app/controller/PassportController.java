package edu.jsp.passport_app.controller;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import edu.jsp.passport_app.model.Passport;
import edu.jsp.passport_app.service.PassportService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/passport")
@CrossOrigin("*")
public class PassportController {

    @Autowired
    private PassportService service;

    @PostMapping("/apply")
    public Passport apply(@RequestBody Passport passport) {
        return service.applyPassport(passport);
    }

    @GetMapping("/status/{id}")
    public Optional<Passport> status(@PathVariable Long id) {
        return service.getStatus(id);
    }

    @GetMapping("/user/{userId}")
    public List<Passport> getByUser(@PathVariable Long userId) {
        return service.getPassportsByUserId(userId);
    }

    @GetMapping("/all")
    public List<Passport> getAll() {
        return service.getAllPassports();
    }

    @PutMapping("/update/{id}")
    public Passport update(
            @PathVariable Long id, 
            @RequestParam String status, 
            @RequestParam(required = false) String remarks) {
        return service.updateStatus(id, status, remarks);
    }
}