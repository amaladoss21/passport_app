package edu.jsp.passport_app.repository;



import org.springframework.data.jpa.repository.JpaRepository;
import edu.jsp.passport_app.model.Passport;

import java.util.List;

public interface PassportRepository extends JpaRepository<Passport, Long> {
    List<Passport> findByUserId(Long userId);
}