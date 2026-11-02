package com.destimatch.tripintents.service;

import com.destimatch.tripintents.api.dto.response.DepartureCityView;
import jakarta.inject.Singleton;
import jakarta.ws.rs.BadRequestException;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

@Singleton
public class DepartureCityCatalog {
    private static final Set<String> COUNTRIES = Set.of("FR", "BE", "CH", "CA", "US", "MA");
    private static final String HEADER = "id\tcountryCode\tname\tregionName\tlatitude\tlongitude\tpopulation\talternateNames";
    private static final Pattern MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern SEPARATORS = Pattern.compile("[^\\p{L}\\p{N}]+");
    private static final Pattern PARIS_DISTRICT =
            Pattern.compile("^paris (0?[1-9]|1[0-9]|20)( .*)?$");
    private final Map<Long, City> cities;

    public DepartureCityCatalog() {
        this(DepartureCityCatalog.class.getResourceAsStream("/data/departure-cities.tsv"));
    }

    DepartureCityCatalog(InputStream input) {
        if (input == null) throw new IllegalStateException("Catalogue des villes absent");
        Map<Long, City> loaded = new HashMap<>();
        Set<String> covered = new HashSet<>();
        int lineNumber = 1;
        try (var reader = new BufferedReader(new InputStreamReader(input, StandardCharsets.UTF_8))) {
            if (!HEADER.equals(reader.readLine())) throw new IllegalArgumentException("En-tête TSV invalide");
            String line;
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                String[] f = line.split("\t", -1);
                if (f.length != 8) throw new IllegalArgumentException("8 colonnes attendues");
                long id = Long.parseLong(f[0]);
                double lat = Double.parseDouble(f[4]), lng = Double.parseDouble(f[5]);
                long population = Long.parseLong(f[6]);
                if (id <= 0 || id > 9007199254740991L || !COUNTRIES.contains(f[1])
                        || f[2].isBlank() || f[2].length() > 200 || f[3].length() > 200
                        || !Double.isFinite(lat) || !Double.isFinite(lng)
                        || lat < -90 || lat > 90 || lng < -180 || lng > 180 || population < 0) {
                    throw new IllegalArgumentException("Ville invalide");
                }
                var view = new DepartureCityView(id, f[2], f[3].isBlank() ? null : f[3], f[1], lat, lng);
                var aliases = new LinkedHashSet<String>();
                for (String alias : f[7].split(",")) {
                    String normalized = normalize(alias);
                    if (!normalized.isEmpty()) aliases.add(normalized);
                }
                var city = new City(view, population, normalize(f[2]), List.copyOf(aliases));
                if (loaded.putIfAbsent(id, city) != null) throw new IllegalArgumentException("Identifiant dupliqué");
                covered.add(f[1]);
            }
            if (!covered.equals(COUNTRIES)) throw new IllegalArgumentException("Pays manquant dans le catalogue");
        } catch (IOException | IllegalArgumentException e) {
            throw new IllegalStateException("Catalogue des villes invalide, ligne " + lineNumber, e);
        }
        cities = Map.copyOf(loaded);
    }

    public List<DepartureCityView> search(String countryCode, String query) {
        String country = country(countryCode);
        if (query == null || query.strip().length() < 2 || query.length() > 80) {
            throw new BadRequestException("q doit contenir entre 2 et 80 caractères");
        }
        String q = normalize(query);
        if (q.length() < 2) throw new BadRequestException("Précisez le nom de la ville");
        var hits = new ArrayList<Hit>();
        for (City city : cities.values()) {
            if (!city.view().countryCode().equals(country)) continue;
            // Garder les arrondissements accessibles par numéro ou quartier,
            // sans saturer les recherches générales « Pa », « Par », « Paris ».
            if (isParisDistrict(city) && "paris".startsWith(q)) continue;
            int rank = rank(city.name(), q, false);
            for (String alias : city.aliases()) rank = Math.min(rank, rank(alias, q, true));
            if (rank < 9) hits.add(new Hit(city, rank));
        }
        hits.sort(Comparator.comparingInt(Hit::rank)
                .thenComparing((Hit hit) -> hit.city().population(), Comparator.reverseOrder())
                .thenComparing(hit -> hit.city().view().name())
                .thenComparingLong(hit -> hit.city().view().id()));
        return hits.stream().limit(10).map(hit -> hit.city().view()).toList();
    }

    public DepartureCityView resolve(Long id, String countryCode) {
        if (id == null) return null;
        String country = country(countryCode);
        City city = cities.get(id);
        if (city == null) throw new BadRequestException("Ville de départ inconnue");
        if (!city.view().countryCode().equals(country)) {
            throw new BadRequestException("La ville de départ ne correspond pas au pays sélectionné");
        }
        return city.view();
    }

    private static String country(String value) {
        String country = value == null ? "" : value.strip().toUpperCase(Locale.ROOT);
        if (!COUNTRIES.contains(country)) throw new BadRequestException("Pays de départ non pris en charge");
        return country;
    }

    private static String normalize(String value) {
        String text = MARKS.matcher(Normalizer.normalize(value, Normalizer.Form.NFD))
                .replaceAll("").toLowerCase(Locale.ROOT);
        return SEPARATORS.matcher(text).replaceAll(" ").strip();
    }

    private static boolean isParisDistrict(City city) {
        return city.view().countryCode().equals("FR")
                && PARIS_DISTRICT.matcher(city.name()).matches();
    }

    private static int rank(String name, String query, boolean alias) {
        if (name.equals(query)) return alias ? 1 : 0;
        if (alias) {
            // Un alias exact reste reconnu dès deux caractères.
            // Un alias partiel doit commencer par la saisie, à partir de trois.
            return query.codePointCount(0, query.length()) >= 3
                    && name.startsWith(query) ? 4 : 9;
        }
        if (name.startsWith(query)) return 2;
        if (name.contains(" " + query)) return 3;
        return 9;
    }

    private record City(DepartureCityView view, long population, String name, List<String> aliases) {}
    private record Hit(City city, int rank) {}
}
