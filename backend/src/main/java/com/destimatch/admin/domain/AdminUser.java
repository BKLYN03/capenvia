package com.destimatch.admin.domain;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "admin_users")
public class AdminUser {

    @Id
    @GeneratedValue
    public UUID id;

    @Column(name = "username", nullable = false, unique = true, length = 100)
    public String username;

    @Column(name = "password_hash", nullable = false, columnDefinition = "TEXT")
    public String passwordHash;

    @Column(name = "active", nullable = false)
    public Boolean active;

    @Column(name = "last_login_at")
    public LocalDateTime lastLoginAt;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }

        if (active == null) {
            active = true;
        }
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
