package com.destimatch.users.api.dto.response;

import com.destimatch.users.domain.User;
import java.time.LocalDateTime;
import java.util.UUID;

public class UserResponse {

    public UUID id;
    public String email;
    public String displayName;
    public LocalDateTime createdAt;

    public static UserResponse from(User user) {
        UserResponse response = new UserResponse();
        response.id = user.id;
        response.email = user.email;
        response.displayName = user.displayName;
        response.createdAt = user.createdAt;
        return response;
    }
}
