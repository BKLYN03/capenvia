package com.destimatch.admin.api.dto.response;

import com.destimatch.admin.domain.AdminUser;

import java.util.UUID;

public class AdminAuthResponse {

    public String token;
    public AdminUserView admin;

    public static AdminAuthResponse from(String token, AdminUser adminUser) {
        AdminAuthResponse response = new AdminAuthResponse();

        response.token = token;
        response.admin = AdminUserView.from(adminUser);

        return response;
    }

    public static class AdminUserView {
        public UUID id;
        public String username;

        public static AdminUserView from(AdminUser adminUser) {
            AdminUserView view = new AdminUserView();

            view.id = adminUser.id;
            view.username = adminUser.username;

            return view;
        }
    }
}
