package com.destimatch.admin.persistence;

import com.destimatch.admin.domain.AdminUser;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class AdminUserRepository implements PanacheRepositoryBase<AdminUser, UUID> {

    public Optional<AdminUser> findByUsername(String username) {
        return find("lower(username) = ?1", username.toLowerCase())
                .firstResultOptional();
    }

    public boolean existsByUsername(String username) {
        return findByUsername(username).isPresent();
    }
}
