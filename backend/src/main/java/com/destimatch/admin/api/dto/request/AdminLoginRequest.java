package com.destimatch.admin.api.dto.request;

import jakarta.validation.constraints.NotBlank;

public class AdminLoginRequest {

    @NotBlank
    public String username;

    @NotBlank
    public String password;
}
