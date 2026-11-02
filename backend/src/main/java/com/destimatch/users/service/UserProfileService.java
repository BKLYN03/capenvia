package com.destimatch.users.service;

import com.destimatch.users.api.dto.request.UpdateUserProfileRequest;
import com.destimatch.users.domain.UserProfile;
import com.destimatch.users.persistence.UserProfileRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;

import java.util.UUID;

@ApplicationScoped
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;
    private final CurrentUserService currentUserService;

    public UserProfileService(
            UserProfileRepository userProfileRepository,
            CurrentUserService currentUserService
    ) {
        this.userProfileRepository = userProfileRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public UserProfile getOrCreateMine() {
        UUID userId = currentUserService.requireCurrentUserId();

        return userProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    userProfileRepository.insertDefaultProfileIfMissing(userId);

                    return userProfileRepository.findByUserId(userId)
                            .orElseThrow(() -> new IllegalStateException(
                                    "Unable to create or load user profile for user: " + userId
                            ));
                });
    }

    @Transactional
    public UserProfile updateMine(UpdateUserProfileRequest request) {
        UserProfile profile = getOrCreateMine();

        if (request.primaryPersona != null) {
            profile.primaryPersona = normalizeLower(request.primaryPersona);
        }

        if (request.budgetLevel != null) {
            profile.budgetLevel = normalizeLower(request.budgetLevel);
        }

        if (request.baseDailyBudget != null) {
            profile.baseDailyBudget = request.baseDailyBudget;
        }

        if (request.budgetFlexibilityPercent != null) {
            profile.budgetFlexibilityPercent = request.budgetFlexibilityPercent;
        }

        if (request.crowdTolerance != null) {
            profile.crowdTolerance = normalizeLower(request.crowdTolerance);
        }

        if (request.safetySensitivity != null) {
            profile.safetySensitivity = normalizeLower(request.safetySensitivity);
        }

        if (request.accessibilityNeeds != null) {
            profile.accessibilityNeeds = normalizeText(request.accessibilityNeeds);
        }

        if (request.preferredContinents != null) {
            profile.preferredContinents = request.preferredContinents;
        }

        if (request.excludedContinents != null) {
            profile.excludedContinents = request.excludedContinents;
        }

        return profile;
    }

    private String normalizeText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private String normalizeLower(String value) {
        String normalized = normalizeText(value);

        return normalized != null ? normalized.toLowerCase() : null;
    }
}
