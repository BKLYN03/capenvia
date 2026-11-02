package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.LanguageComfortFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@ApplicationScoped
public class LanguageComfortFitService {

    public LanguageComfortFitResult calculate(
            Destination destination,
            String languageComfort,
            String travelerType,
            String departureCountryCode
    ) {
        if (destination == null) {
            return LanguageComfortFitResult.neutral();
        }

        String normalizedComfort = normalize(languageComfort);
        String normalizedTravelerType = normalize(travelerType);
        String normalizedDepartureCountry = normalize(departureCountryCode);

        if (normalizedComfort == null) {
            normalizedComfort = "medium";
        }

        boolean frenchDeparture = isFrenchSpeakingDeparture(normalizedDepartureCountry);
        boolean frenchFriendly = isFrenchFriendly(destination);
        boolean englishFriendly = isEnglishFriendly(destination);
        boolean lowEnglish = "low".equals(normalize(destination.englishProficiency));
        boolean distantLanguage = isDistantLanguage(destination, frenchDeparture);

        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        int score = 0;

        if (frenchDeparture && frenchFriendly) {
            reasons.add("Français disponible pour faciliter le séjour");
            score += 4;
        } else if (englishFriendly) {
            reasons.add("Anglais disponible pour faciliter le séjour");
            score += 3;
        }

        if ("high".equals(normalizedComfort)) {
            score += calculateHighComfortFit(
                    englishFriendly,
                    frenchDeparture,
                    frenchFriendly,
                    distantLanguage,
                    reasons,
                    tradeoffs
            );
        } else if ("medium".equals(normalizedComfort)) {
            score += calculateMediumComfortFit(
                    englishFriendly,
                    frenchDeparture,
                    frenchFriendly,
                    distantLanguage,
                    reasons,
                    tradeoffs
            );
        } else if ("low".equals(normalizedComfort)) {
            score += calculateLowComfortFit(
                    englishFriendly,
                    frenchDeparture,
                    frenchFriendly,
                    lowEnglish,
                    distantLanguage,
                    normalizedTravelerType,
                    reasons,
                    tradeoffs
            );
        }

        if ("family".equals(normalizedTravelerType) && lowEnglish && !frenchFriendly) {
            tradeoffs.add("Communication à anticiper pour un voyage en famille");
            score -= 2;
        }

        if ("solo".equals(normalizedTravelerType) && lowEnglish && !frenchFriendly) {
            tradeoffs.add("Anglais local limité, à anticiper en voyage solo");
            score -= 1;
        }

        return new LanguageComfortFitResult(
                Math.clamp(score, -6, 6),
                reasons.stream().distinct().limit(3).toList(),
                tradeoffs.stream().distinct().limit(3).toList()
        );
    }

    private int calculateHighComfortFit(
            boolean englishFriendly,
            boolean frenchDeparture,
            boolean frenchFriendly,
            boolean distantLanguage,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (frenchDeparture && frenchFriendly) {
            return 2;
        }

        if (englishFriendly) {
            addSecondaryLanguageReason(
                    reasons,
                    "Confort linguistique rassurant pour cette destination"
            );
            return 2;
        }

        if (distantLanguage) {
            tradeoffs.add("Langue locale plus éloignée, mais cela reste secondaire si vous êtes à l’aise");
            return -1;
        }

        return 0;
    }

    private int calculateMediumComfortFit(
            boolean englishFriendly,
            boolean frenchDeparture,
            boolean frenchFriendly,
            boolean distantLanguage,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (frenchDeparture && frenchFriendly) {
            return 2;
        }

        if (englishFriendly) {
            addSecondaryLanguageReason(
                    reasons,
                    "Destination accessible malgré une langue différente"
            );
            return 1;
        }

        if (distantLanguage) {
            tradeoffs.add("Langue locale plus éloignée, anglais à vérifier");
            return -2;
        }

        return 0;
    }

    private int calculateLowComfortFit(
            boolean englishFriendly,
            boolean frenchDeparture,
            boolean frenchFriendly,
            boolean lowEnglish,
            boolean distantLanguage,
            String travelerType,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (frenchDeparture && frenchFriendly) {
            addSecondaryLanguageReason(
                    reasons,
                    "Confort linguistique rassurant pour cette destination"
            );
            return 3;
        }

        if (englishFriendly) {
            addSecondaryLanguageReason(
                    reasons,
                    "Anglais disponible pour limiter la barrière linguistique"
            );
            return 2;
        }

        if (lowEnglish || distantLanguage) {
            if ("family".equals(travelerType)) {
                tradeoffs.add("Communication à anticiper pour un voyage en famille");
            } else {
                tradeoffs.add("Langue locale plus éloignée, anglais à vérifier");
            }

            return -4;
        }

        return 0;
    }

    private void addSecondaryLanguageReason(List<String> reasons, String reason) {
        if (hasPrimaryLanguageReason(reasons)) {
            return;
        }

        reasons.add(reason);
    }

    private boolean hasPrimaryLanguageReason(List<String> reasons) {
        return reasons.contains("Français disponible pour faciliter le séjour")
                || reasons.contains("Anglais disponible pour faciliter le séjour");
    }

    private boolean isFrenchSpeakingDeparture(String departureCountryCode) {
        return "fr".equals(departureCountryCode)
                || "be".equals(departureCountryCode)
                || "ch".equals(departureCountryCode)
                || "ca".equals(departureCountryCode);
    }

    private boolean isFrenchFriendly(Destination destination) {
        String searchable = normalize(join(
                destination.countryName,
                destination.primaryLanguage,
                destination.spokenLanguages
        ));

        if (searchable == null) {
            return false;
        }

        return searchable.contains("francais")
                || searchable.contains("francophone")
                || searchable.contains("french");
    }

    private boolean isEnglishFriendly(Destination destination) {
        String englishProficiency = normalize(destination.englishProficiency);

        if ("high".equals(englishProficiency)) {
            return true;
        }

        String searchable = normalize(join(
                destination.primaryLanguage,
                destination.spokenLanguages
        ));

        return searchable != null
                && (searchable.contains("anglais") || searchable.contains("english"));
    }

    private boolean isDistantLanguage(Destination destination, boolean frenchDeparture) {
        String searchable = normalize(join(
                destination.primaryLanguage,
                destination.spokenLanguages
        ));

        if (searchable == null) {
            return false;
        }

        if (frenchDeparture && isFrenchFriendly(destination)) {
            return false;
        }

        return !searchable.contains("anglais")
                && !searchable.contains("english")
                && !searchable.contains("francais")
                && !searchable.contains("french")
                && !searchable.contains("espagnol")
                && !searchable.contains("spanish")
                && !searchable.contains("portugais")
                && !searchable.contains("portuguese")
                && !searchable.contains("italien")
                && !searchable.contains("italian");
    }

    private String join(String... values) {
        StringBuilder builder = new StringBuilder();

        for (String value : values) {
            if (value == null || value.isBlank()) {
                continue;
            }

            if (!builder.isEmpty()) {
                builder.append(" ");
            }

            builder.append(value);
        }

        return builder.isEmpty() ? null : builder.toString();
    }

    private String normalize(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        String withoutAccents = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        return withoutAccents.trim().toLowerCase(Locale.ROOT);
    }
}
