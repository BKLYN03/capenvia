package com.destimatch.users.api.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;
import java.util.List;

public class UpdateUserProfileRequest {

    public String primaryPersona;

    public String budgetLevel;

    public BigDecimal baseDailyBudget;

    @DecimalMin("0")
    @DecimalMax("100")
    public BigDecimal budgetFlexibilityPercent;

    public String crowdTolerance;

    public String safetySensitivity;

    public String accessibilityNeeds;

    public List<String> preferredContinents;

    public List<String> excludedContinents;
}
