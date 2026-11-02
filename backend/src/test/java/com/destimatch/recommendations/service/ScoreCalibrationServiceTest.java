package com.destimatch.recommendations.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ScoreCalibrationServiceTest {

    private final ScoreCalibrationService service = new ScoreCalibrationService();

    @Test
    void shouldKeepLowScoresReadable() {
        assertEquals(45, service.calibratePublicScore(45));
        assertEquals(65, service.calibratePublicScore(65));
    }

    @Test
    void shouldCompressGoodScores() {
        assertEquals(76, service.calibratePublicScore(80));
        assertEquals(80, service.calibratePublicScore(85));
    }

    @Test
    void shouldAvoidMappingEveryExcellentRawScoreToNinety() {
        assertEquals(83, service.calibratePublicScore(90));
        assertEquals(89, service.calibratePublicScore(100));
        assertEquals(91, service.calibratePublicScore(108));
        assertEquals(94, service.calibratePublicScore(120));
    }

    @Test
    void shouldCapVeryHighScores() {
        assertEquals(95, service.calibratePublicScore(130));
        assertEquals(95, service.calibratePublicScore(200));
    }

    @Test
    void shouldClampNegativeScoresToZero() {
        assertEquals(0, service.calibratePublicScore(-20));
    }
}
