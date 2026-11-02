package com.destimatch.tripintents.service;

import org.junit.jupiter.api.Test;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import static org.junit.jupiter.api.Assertions.*;

class DepartureCityCatalogTest {
    private static String row(long id, String country, String name, String aliases) {
        return id + "\t" + country + "\t" + name
                + "\tRegion test\t48.0\t2.0\t1000\t" + aliases + "\n";
    }

    private DepartureCityCatalog catalog(boolean padded) {
        var data = new StringBuilder(
                "id\tcountryCode\tname\tregionName\tlatitude\tlongitude\tpopulation\talternateNames\n");
        data.append(row(1, "FR", "Paris", ""));
        for (int n = 1; n <= 20; n++) {
            String number = padded && n < 10 ? "0" + n : Integer.toString(n);
            String district = n == 1 ? "Louvre" : n == 15 ? "Vaugirard" : "Quartier test";
            data.append(row(100 + n, "FR", "Paris " + number + " " + district, ""));
        }
        data.append(row(2, "BE", "Antwerp", "Anvers,Antwerpen"));
        data.append(row(3, "CA", "Paris", ""));
        data.append(row(4, "US", "New York City", "New York"));
        data.append(row(5, "CH", "Bern", "Berne"));
        data.append(row(6, "MA", "Marrakesh", "Marrakech"));
        data.append(row(7, "FR", "Dunkirk", "Dunkerque"));
        // Alias synthetique pour verifier le bruit sur une saisie courte.
        data.append(row(8, "FR", "Reims", "Duro test"));
        return new DepartureCityCatalog(new ByteArrayInputStream(
                data.toString().getBytes(StandardCharsets.UTF_8)));
    }

    @Test
    void broadParisQueriesExcludeDistrictsWithAndWithoutLeadingZeros() {
        for (boolean padded : new boolean[]{false, true}) {
            var catalog = catalog(padded);
            for (String query : new String[]{"Pa", "Par", "Pari", "Paris"}) {
                var hits = catalog.search("FR", query);
                assertTrue(hits.stream().anyMatch(city -> city.id() == 1L), query);
                assertFalse(hits.stream().anyMatch(city -> city.id() >= 101L
                        && city.id() <= 120L), "District returned: " + query + ", padded=" + padded);
            }
        }
    }

    @Test
    void explicitDistrictQueriesStillWork() {
        for (boolean padded : new boolean[]{false, true}) {
            var catalog = catalog(padded);
            String first = padded ? "Paris 01" : "Paris 1";
            assertTrue(catalog.search("FR", first).stream().anyMatch(city -> city.id() == 101L), first);
            assertTrue(catalog.search("FR", "Louvre").stream().anyMatch(city -> city.id() == 101L), "Louvre");
            assertTrue(catalog.search("FR", "Paris 15").stream().anyMatch(city -> city.id() == 115L), "Paris 15");
            assertTrue(catalog.search("FR", "Vaugirard").stream().anyMatch(city -> city.id() == 115L), "Vaugirard");
        }
    }

    @Test
    void usefulAliasesRemainAndShortAliasNoiseIsExcluded() {
        var catalog = catalog(true);
        assertEquals("Antwerp", catalog.search("BE", "Anvers").getFirst().name());
        assertEquals("Antwerp", catalog.search("BE", "Anv").getFirst().name());
        assertEquals("Dunkirk", catalog.search("FR", "Dunkerque").getFirst().name());
        var hits = catalog.search("FR", "Du");
        assertTrue(hits.stream().anyMatch(city -> city.id() == 7L), "Dunkirk");
        assertFalse(hits.stream().anyMatch(city -> city.id() == 8L), "Short alias noise");
    }

    @Test
    void hiddenDistrictsRemainResolvableAndCountriesStaySeparate() {
        var catalog = catalog(true);
        assertEquals("Paris 01 Louvre", catalog.resolve(101L, "FR").name());
        assertEquals("Paris 15 Vaugirard", catalog.resolve(115L, "FR").name());
        var canada = catalog.search("CA", "Paris");
        assertEquals(1, canada.size());
        assertEquals(3L, canada.getFirst().id().longValue());
    }
}
