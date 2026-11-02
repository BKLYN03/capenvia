package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.LanguageComfortFitResult;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class LanguageComfortFitServiceTest {

    private final LanguageComfortFitService service = new LanguageComfortFitService();

    @Test
    void shouldRewardFrenchFriendlyDestinationForFrenchDeparture() {
        Destination destination = new Destination();
        destination.countryName = "Canada";
        destination.primaryLanguage = "Français";
        destination.spokenLanguages = "Français, anglais";
        destination.englishProficiency = "high";

        LanguageComfortFitResult result = service.calculate(
                destination,
                "low",
                "family",
                "FR"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Français disponible pour faciliter le séjour"));
    }

    @Test
    void shouldRewardEnglishFriendlyDestination() {
        Destination destination = new Destination();
        destination.countryName = "Portugal";
        destination.primaryLanguage = "Portugais";
        destination.spokenLanguages = "Portugais, anglais touristique";
        destination.englishProficiency = "high";

        LanguageComfortFitResult result = service.calculate(
                destination,
                "medium",
                "solo",
                "FR"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Anglais disponible pour faciliter le séjour"));
    }

    @Test
    void shouldWarnLowComfortFamilyWhenEnglishIsLimited() {
        Destination destination = new Destination();
        destination.countryName = "Japon";
        destination.primaryLanguage = "Japonais";
        destination.spokenLanguages = "Japonais";
        destination.englishProficiency = "low";

        LanguageComfortFitResult result = service.calculate(
                destination,
                "low",
                "family",
                "FR"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Communication à anticiper pour un voyage en famille"));
    }

    @Test
    void shouldWarnSoloTravelerWhenEnglishIsLimited() {
        Destination destination = new Destination();
        destination.countryName = "Laos";
        destination.primaryLanguage = "Lao";
        destination.spokenLanguages = "Lao";
        destination.englishProficiency = "low";

        LanguageComfortFitResult result = service.calculate(
                destination,
                "medium",
                "solo",
                "FR"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Langue locale plus éloignée, anglais à vérifier"));
    }
}
