package com.destimatch.auth.api.dto.response;

import com.destimatch.users.api.dto.response.UserResponse;
import com.destimatch.users.domain.User;

public class AuthResponse {

    public String token;
    public UserResponse user;

    public static AuthResponse from(String token, User user) {
        AuthResponse response = new AuthResponse();
        response.token = token;
        response.user = UserResponse.from(user);
        return response;
    }
}
