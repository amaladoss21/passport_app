package edu.jsp.passport_app.repository;



import org.springframework.data.jpa.repository.JpaRepository;

import edu.jsp.passport_app.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByEmail(String email);

}