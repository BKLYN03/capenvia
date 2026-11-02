package com.destimatch.users.api.dto.response;

import com.destimatch.users.domain.UserProfile;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class UserProfileResponse {

    public UUID id;
    public UUID userId;
    public String primaryPersona;
    public String budgetLevel;
    public BigDecimal baseDailyBudget;
    public BigDecimal budgetFlexibilityPercent;
    public String crowdTolerance;
    public String safetySensitivity;
    public String accessibilityNeeds;
    public List<String> preferredContinents;
    public List<String> excludedContinents;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    public static UserProfileResponse from(UserProfile profile) {
        UserProfileResponse response = new UserProfileResponse();

        response.id = profile.id;
        response.userId = profile.userId;
        response.primaryPersona = profile.primaryPersona;
        response.budgetLevel = profile.budgetLevel;
        response.baseDailyBudget = profile.baseDailyBudget;
        response.budgetFlexibilityPercent = profile.budgetFlexibilityPercent;
        response.crowdTolerance = profile.crowdTolerance;
        response.safetySensitivity = profile.safetySensitivity;
        response.accessibilityNeeds = profile.accessibilityNeeds;
        response.preferredContinents = profile.preferredContinents;
        response.excludedContinents = profile.excludedContinents;
        response.createdAt = profile.createdAt;
        response.updatedAt = profile.updatedAt;

        return response;
    }
}
