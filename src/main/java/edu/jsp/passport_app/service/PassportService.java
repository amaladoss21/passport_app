package edu.jsp.passport_app.service;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

import edu.jsp.passport_app.model.Passport;
import edu.jsp.passport_app.repository.PassportRepository;

@Service
public class PassportService {

    @Autowired
    private PassportRepository repo;

    public Passport applyPassport(Passport passport) {
        return repo.save(passport);
    }

    public Optional<Passport> getStatus(Long id) {
        return repo.findById(id);
    }

    public List<Passport> getPassportsByUserId(Long userId) {
        return repo.findByUserId(userId);
    }

    public List<Passport> getAllPassports() {
        return repo.findAll();
    }

    public Passport updateStatus(Long id, String status, String remarks) {
        Passport p = repo.findById(id).orElseThrow(() -> new RuntimeException("Passport Application not found with id: " + id));
        p.setStatus(status);
        if (remarks != null) {
            p.setRemarks(remarks);
        }
        return repo.save(p);
    }
}