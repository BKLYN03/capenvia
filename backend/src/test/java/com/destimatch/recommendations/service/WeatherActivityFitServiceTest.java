package com.destimatch.recommendations.service;

import com.destimatch.recommendations.service.result.WeatherActivityFitResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WeatherActivityFitServiceTest {

    private final WeatherActivityFitService service = new WeatherActivityFitService();

    @Test
    void sunAloneDoesNotTriggerBeachWeatherAdvice() {
        for (int temp : new int[]{3, 27, 35}) {
            WeatherActivityFitResult result = service.calculate(Set.of("soleil"),
                    BigDecimal.valueOf(temp), BigDecimal.valueOf(30));
            assertEquals(0, result.score());
            assertTrue(result.reasons().isEmpty());
            assertTrue(result.tradeoffs().isEmpty());
        }
        WeatherActivityFitResult beach = service.calculate(Set.of("soleil", "plage"),
                BigDecimal.valueOf(3), BigDecimal.valueOf(30));
        assertTrue(beach.tradeoffs().contains("Température moins idéale pour une envie plage"));
    }

    @Test
    void shouldRewardBeachIntentWithWarmAndNotTooRainyWeather() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("plage", "tropical"),
                BigDecimal.valueOf(27),
                BigDecimal.valueOf(90)
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Conditions météo cohérentes pour plage et détente"));
        assertTrue(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldPenalizeBeachIntentDuringVeryRainyPeriod() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("plage", "tropical"),
                BigDecimal.valueOf(27),
                BigDecimal.valueOf(280)
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Période très pluvieuse pour une envie plage"));
    }

    @Test
    void shouldRewardOutdoorIntentWithMildAndDryWeather() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("randonnee", "nature-faune"),
                BigDecimal.valueOf(19),
                BigDecimal.valueOf(70)
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Météo favorable aux activités extérieures"));
    }

    @Test
    void shouldPenalizeOutdoorIntentDuringExtremeHeat() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("randonnee", "aventure"),
                BigDecimal.valueOf(35),
                BigDecimal.valueOf(40)
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Chaleur à anticiper pour randonnée et activités extérieures"));
    }

    @Test
    void shouldBeLenientForUrbanIntentWithComfortableWeather() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("city-break", "culture"),
                BigDecimal.valueOf(21),
                BigDecimal.valueOf(130)
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Température adaptée aux visites et balades"));
    }

    @Test
    void shouldReturnNeutralWhenClimateIsMissing() {
        WeatherActivityFitResult result = service.calculate(
                Set.of("plage"),
                null,
                null
        );

        assertEquals(0, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }
}
