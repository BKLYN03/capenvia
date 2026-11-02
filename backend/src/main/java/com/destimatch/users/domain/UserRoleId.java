package com.destimatch.users.domain;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

public class UserRoleId implements Serializable {

    public UUID userId;
    public String role;

    public UserRoleId() {
    }

    public UserRoleId(UUID userId, String role) {
        this.userId = userId;
        this.role = role;
    }

    @Override
    public boolean equals(Object object) {
        if (this == object) {
            return true;
        }

        if (!(object instanceof UserRoleId other)) {
            return false;
        }

        return Objects.equals(userId, other.userId)
                && Objects.equals(role, other.role);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, role);
    }
}
