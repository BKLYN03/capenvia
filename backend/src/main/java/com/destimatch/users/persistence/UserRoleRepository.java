package com.destimatch.users.persistence;

import com.destimatch.users.domain.UserRole;
import com.destimatch.users.domain.UserRoleId;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class UserRoleRepository implements PanacheRepositoryBase<UserRole, UserRoleId> {

    public List<String> listRoleNamesByUserId(UUID userId) {
        return list("userId", userId)
                .stream()
                .map(userRole -> userRole.role)
                .toList();
    }

    public void addRole(UUID userId, String role) {
        UserRole userRole = new UserRole();
        userRole.userId = userId;
        userRole.role = role;
        persist(userRole);
    }
}
