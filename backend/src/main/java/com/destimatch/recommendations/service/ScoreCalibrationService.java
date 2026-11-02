package com.destimatch.recommendations.service;

import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ScoreCalibrationService {

    public int calibratePublicScore(int rawScore) {
        int raw = Math.max(0, rawScore);

        if (raw <= 65) {
            return raw;
        }

        if (raw <= 85) {
            return 65 + (int) Math.round((raw - 65) * 0.75);
        }

        if (raw <= 100) {
            return 80 + (int) Math.round((raw - 85) * 0.60);
        }

        if (raw <= 120) {
            return 89 + (int) Math.round((raw - 100) * 0.25);
        }

        return 95;
    }
}
