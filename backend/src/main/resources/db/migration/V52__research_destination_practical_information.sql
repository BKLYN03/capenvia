-- Evidence checked on 2026-12-03. Populate only city-level facts with
-- attributable sources; do not infer safety scores, ranges, or unsupported tiers.
--
-- BudgetYourTrip daily averages include accommodation, meals, local
-- transportation, entry tickets and sightseeing, and exclude international
-- transportation. The site separately publishes daily point estimates for
-- Budget, Mid-Range, and Luxury travelers for seven cities. Store those direct
-- estimates as typical costs only; never sum the category averages or invent
-- min/max ranges or a fourth style. City-level pages were not available for
-- Kigali and Papeete; country-level figures are not substituted.
--
-- France Diplomatie safety maps are geographically specific and do not map
-- directly to CapEnvia's subjective safety levels. Store the official advice
-- link instead of assigning a synthetic score.
-- No English-proficiency grades are assigned: a country's official language
-- does not establish a city-level proficiency score.

ALTER TABLE destinations
    ADD COLUMN average_daily_cost_source_name VARCHAR(160),
    ADD COLUMN average_daily_cost_source_url VARCHAR(2048),
    ADD COLUMN average_daily_cost_verified_on DATE,
    ADD COLUMN best_period_source_name VARCHAR(160),
    ADD COLUMN best_period_source_url VARCHAR(2048),
    ADD COLUMN best_period_verified_on DATE,
    ADD COLUMN language_source_name VARCHAR(160),
    ADD COLUMN language_source_url VARCHAR(2048),
    ADD COLUMN language_verified_on DATE,
    ADD COLUMN visa_source_name VARCHAR(160),
    ADD COLUMN visa_source_url VARCHAR(2048),
    ADD COLUMN visa_verified_on DATE,
    ADD COLUMN safety_source_name VARCHAR(160),
    ADD COLUMN safety_source_url VARCHAR(2048),
    ADD COLUMN safety_verified_on DATE,
    ADD CONSTRAINT ck_destinations_average_cost_source_complete CHECK (
        (average_daily_cost_source_name IS NULL
            AND average_daily_cost_source_url IS NULL
            AND average_daily_cost_verified_on IS NULL)
        OR (
            average_daily_cost_source_name IS NOT NULL
            AND btrim(average_daily_cost_source_name) <> ''
            AND average_daily_cost_source_url IS NOT NULL
            AND average_daily_cost_source_url ~ '^https://[^[:space:]]+$'
            AND average_daily_cost_verified_on IS NOT NULL
        )
    ),
    ADD CONSTRAINT ck_destinations_best_period_source_complete CHECK (
        (best_period_source_name IS NULL
            AND best_period_source_url IS NULL
            AND best_period_verified_on IS NULL)
        OR (
            best_period_source_name IS NOT NULL
            AND btrim(best_period_source_name) <> ''
            AND best_period_source_url IS NOT NULL
            AND best_period_source_url ~ '^https://[^[:space:]]+$'
            AND best_period_verified_on IS NOT NULL
        )
    ),
    ADD CONSTRAINT ck_destinations_language_source_complete CHECK (
        (language_source_name IS NULL
            AND language_source_url IS NULL
            AND language_verified_on IS NULL)
        OR (
            language_source_name IS NOT NULL
            AND btrim(language_source_name) <> ''
            AND language_source_url IS NOT NULL
            AND language_source_url ~ '^https://[^[:space:]]+$'
            AND language_verified_on IS NOT NULL
        )
    ),
    ADD CONSTRAINT ck_destinations_visa_source_complete CHECK (
        (visa_source_name IS NULL
            AND visa_source_url IS NULL
            AND visa_verified_on IS NULL)
        OR (
            visa_source_name IS NOT NULL
            AND btrim(visa_source_name) <> ''
            AND visa_source_url IS NOT NULL
            AND visa_source_url ~ '^https://[^[:space:]]+$'
            AND visa_verified_on IS NOT NULL
        )
    ),
    ADD CONSTRAINT ck_destinations_safety_source_complete CHECK (
        (safety_source_name IS NULL
            AND safety_source_url IS NULL
            AND safety_verified_on IS NULL)
        OR (
            safety_source_name IS NOT NULL
            AND btrim(safety_source_name) <> ''
            AND safety_source_url IS NOT NULL
            AND safety_source_url ~ '^https://[^[:space:]]+$'
            AND safety_verified_on IS NOT NULL
        )
    );

COMMENT ON COLUMN destinations.average_daily_cost_source_url IS
    'Source for the general average daily cost; this is not a style-specific budget range.';
COMMENT ON COLUMN destinations.best_period_source_url IS
    'Source supporting the destination-specific recommended travel period.';
COMMENT ON COLUMN destinations.language_source_url IS
    'Source for language facts; national data is labeled as such when not city-specific.';
COMMENT ON COLUMN destinations.visa_source_url IS
    'Source for French-nationality entry and visa information; check current rules before travel.';
COMMENT ON COLUMN destinations.safety_source_url IS
    'Official travel-safety advice; deliberately not converted into a synthetic safety score.';

WITH language_data (
    slug,
    country_code,
    primary_language,
    spoken_languages,
    english_proficiency,
    source_name,
    source_url
) AS (
    VALUES
        (
            'dakar', 'SN',
            'Français (officiel); wolof courant',
            'Français (officiel), wolof, diola, malinké, pulaar, sérère et soninké (repères nationaux)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/senegal/presentation-du-senegal'
        ),
        (
            'kigali', 'RW',
            'Kinyarwanda (langue courante)',
            'Kinyarwanda; anglais, français et kiswahili (langues officielles au Rwanda)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/rwanda/presentation-du-rwanda'
        ),
        (
            'san-jose', 'CR',
            'Espagnol',
            'Espagnol (langue officielle)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/costa-rica/presentation-du-costa-rica'
        ),
        (
            'la-havane', 'CU',
            'Espagnol',
            'Espagnol (langue officielle)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/cuba/presentation-de-cuba'
        ),
        (
            'cusco', 'PE',
            'Espagnol',
            'Espagnol; quechua, aymara et langues amazoniennes également pratiqués au Pérou (repères nationaux)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/perou/presentation-du-perou'
        ),
        (
            'quito', 'EC',
            'Espagnol',
            'Espagnol; kichwa et shuar parmi les langues autochtones du pays (repères nationaux)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/equateur/presentation-de-l-equateur'
        ),
        (
            'cartagena', 'CO',
            'Espagnol',
            'Espagnol (langue officielle)',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/colombie/presentation-de-la-colombie'
        ),
        (
            'melbourne', 'AU',
            'Anglais',
            'Anglais',
            NULL,
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/australie/presentation-de-l-australie'
        ),
        (
            'papeete', 'PF',
            'Français',
            'Français (langue officielle); tahitien',
            NULL,
            'Légifrance — loi organique n° 2004-192',
            'https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000435515'
        )
)
UPDATE destinations AS d
SET primary_language = COALESCE(d.primary_language, language_data.primary_language),
    spoken_languages = COALESCE(d.spoken_languages, language_data.spoken_languages),
    english_proficiency = COALESCE(d.english_proficiency, language_data.english_proficiency),
    language_source_name = CASE
        WHEN d.primary_language IS NULL AND d.spoken_languages IS NULL
            THEN language_data.source_name
        ELSE d.language_source_name
    END,
    language_source_url = CASE
        WHEN d.primary_language IS NULL AND d.spoken_languages IS NULL
            THEN language_data.source_url
        ELSE d.language_source_url
    END,
    language_verified_on = CASE
        WHEN d.primary_language IS NULL AND d.spoken_languages IS NULL
            THEN DATE '2026-12-03'
        ELSE d.language_verified_on
    END,
    updated_at = CURRENT_TIMESTAMP
FROM language_data
WHERE d.slug = language_data.slug
  AND d.country_code = language_data.country_code;

WITH visa_data (
    slug,
    country_code,
    visa_required_for_fr,
    visa_info,
    source_name,
    source_url
) AS (
    VALUES
        (
            'dakar', 'SN', FALSE,
            'Pour un séjour touristique de moins de 3 mois, les ressortissants français sont exemptés de visa. Le passeport doit rester valide plus de 6 mois après la sortie prévue.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/senegal/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'kigali', 'RW', TRUE,
            'Un visa touristique gratuit, à entrée simple et valable jusqu’à 30 jours, peut être obtenu à l’arrivée. Le passeport doit être valide au moins 6 mois après l’entrée.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/rwanda/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'san-jose', 'CR', FALSE,
            'Pas de visa pour un séjour touristique jusqu’à 180 jours. Prévoir un passeport en bon état, un billet de sortie, un hébergement et des ressources suffisantes.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/costa-rica/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'la-havane', 'CU', TRUE,
            'Un visa touristique électronique est requis. Il permet un séjour de 90 jours, à entrée simple, renouvelable une fois. Le formulaire D’Viajeros doit aussi être rempli dans les 72 heures avant le voyage; passeport valide au moins 6 mois après l’arrivée.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/cuba/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'cusco', 'PE', FALSE,
            'Pas de visa pour un séjour touristique de moins de 90 jours. Le passeport doit être valide au moins 6 mois à l’arrivée.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/perou/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'quito', 'EC', FALSE,
            'Pas de visa pour un séjour touristique jusqu’à 90 jours sur une période de 12 mois. Un passeport valide plus de 6 mois après la sortie et un billet de retour ou de sortie sont requis.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/equateur/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'cartagena', 'CO', FALSE,
            'Pas de visa pour un séjour de 90 jours maximum. Prévoir un billet aller-retour et remplir le formulaire Check-Mig pour une arrivée ou un départ par voie aérienne ou maritime.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/colombie/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'melbourne', 'AU', TRUE,
            'Une autorisation électronique eVisitor (subclass 651) ou un visa est requis avant le départ; les conditions dépendent du motif et de la durée du séjour.',
            'France Diplomatie',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/australie/conseils-aux-voyageurs-entree-sejour'
        ),
        (
            'papeete', 'PF', FALSE,
            'Les ressortissants français et de l’Union européenne n’ont pas besoin de visa pour la Polynésie française. Une carte nationale d’identité française en cours de validité suffit selon Tahiti Tourisme; vérifier aussi les règles applicables aux éventuels pays de transit.',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/preparer-son-voyage/visa-formalites-dentree/'
        )
)
UPDATE destinations AS d
SET visa_required_for_fr = COALESCE(d.visa_required_for_fr, visa_data.visa_required_for_fr),
    visa_info = COALESCE(d.visa_info, visa_data.visa_info),
    visa_source_name = CASE
        WHEN d.visa_required_for_fr IS NULL AND d.visa_info IS NULL
            THEN visa_data.source_name
        ELSE d.visa_source_name
    END,
    visa_source_url = CASE
        WHEN d.visa_required_for_fr IS NULL AND d.visa_info IS NULL
            THEN visa_data.source_url
        ELSE d.visa_source_url
    END,
    visa_verified_on = CASE
        WHEN d.visa_required_for_fr IS NULL AND d.visa_info IS NULL
            THEN DATE '2026-12-03'
        ELSE d.visa_verified_on
    END,
    updated_at = CURRENT_TIMESTAMP
FROM visa_data
WHERE d.slug = visa_data.slug
  AND d.country_code = visa_data.country_code;

WITH safety_data (slug, country_code, source_url) AS (
    VALUES
        (
            'dakar', 'SN',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/senegal/conseils-aux-voyageurs-securite'
        ),
        (
            'kigali', 'RW',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/rwanda/conseils-aux-voyageurs-securite'
        ),
        (
            'san-jose', 'CR',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/costa-rica/conseils-aux-voyageurs-securite'
        ),
        (
            'la-havane', 'CU',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/cuba/conseils-aux-voyageurs-securite'
        ),
        (
            'cusco', 'PE',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/perou/conseils-aux-voyageurs-securite'
        ),
        (
            'quito', 'EC',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/equateur/conseils-aux-voyageurs-securite'
        ),
        (
            'cartagena', 'CO',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/colombie/conseils-aux-voyageurs-securite'
        ),
        (
            'melbourne', 'AU',
            'https://www.diplomatie.gouv.fr/fr/information-par-pays/australie/conseils-aux-voyageurs-securite'
        )
)
UPDATE destinations AS d
SET safety_source_name = 'France Diplomatie',
    safety_source_url = safety_data.source_url,
    safety_verified_on = DATE '2026-12-03',
    updated_at = CURRENT_TIMESTAMP
FROM safety_data
WHERE d.slug = safety_data.slug
  AND d.country_code = safety_data.country_code
  AND d.safety_source_url IS NULL;

WITH climate_data (
    slug,
    country_code,
    best_period,
    source_name,
    source_url
) AS (
    VALUES
        (
            'san-jose', 'CR',
            'Décembre à mars, période plus sèche en Vallée centrale; les conditions varient selon l’altitude et le versant.',
            'Visit Costa Rica — climat de la Vallée centrale',
            'https://www.visitcostarica.com/climate/central-valley-weather-forecast'
        ),
        (
            'cusco', 'PE',
            'Pour l’excursion au sanctuaire de Machu Picchu: avril à novembre, période sèche indiquée par PROMPERÚ; ce repère concerne l’excursion, pas le seul climat urbain de Cusco.',
            'Peru Travel — Cusco, destinations à découvrir',
            'https://www.peru.travel/stories/cusco-6-destinations-you-should-not-miss-on-your-trip-to-the-navel-of-the-world'
        ),
        (
            'kigali', 'RW',
            'Juin à mi-septembre, saison sèche principale; des nuages et de faibles averses restent possibles.',
            'Visit Rwanda — météo',
            'https://visitrwanda.com/facts/weather/'
        ),
        (
            'melbourne', 'AU',
            'Toute l’année; l’été austral (décembre à février) est généralement plus chaud et sec.',
            'Tourism Australia — météo à Melbourne',
            'https://www.australia.com/en/facts-and-planning/weather-in-australia/melbourne-weather.html'
        ),
        (
            'quito', 'EC',
            'Juin à septembre, saison plus sèche avec des matinées ensoleillées; les conditions changent vite selon l’altitude et l’heure.',
            'Quito Turismo — climat mois par mois',
            'https://visitquito.ec/quito-climate-month-by-month-andwhat-to-bring/'
        ),
        (
            'papeete', 'PF',
            'Mai à octobre, période plus fraîche et plus sèche; les conditions varient selon les îles et les côtes.',
            'Tahiti Tourisme — quand partir',
            'https://www.tahititourisme.fr/preparer-son-voyage/quand-partir-a-tahiti-et-ses-iles/'
        ),
        (
            'cartagena', 'CO',
            'Décembre à avril, période généralement plus ensoleillée sur la côte caraïbe; la chaleur reste présente toute l’année.',
            'Colombia Travel — climat et saisons',
            'https://colombia.travel/en/practical-information/weather'
        )
)
UPDATE destinations AS d
SET best_period = COALESCE(d.best_period, climate_data.best_period),
    best_period_source_name = CASE
        WHEN d.best_period IS NULL THEN climate_data.source_name
        ELSE d.best_period_source_name
    END,
    best_period_source_url = CASE
        WHEN d.best_period IS NULL THEN climate_data.source_url
        ELSE d.best_period_source_url
    END,
    best_period_verified_on = CASE
        WHEN d.best_period IS NULL THEN DATE '2026-12-03'
        ELSE d.best_period_verified_on
    END,
    updated_at = CURRENT_TIMESTAMP
FROM climate_data
WHERE d.slug = climate_data.slug
  AND d.country_code = climate_data.country_code;

WITH cost_data (
    slug,
    country_code,
    average_daily_cost,
    currency_code,
    source_url
) AS (
    VALUES
        (
            'cusco', 'PE', 223.00, 'PEN',
            'https://www.budgetyourtrip.com/peru/cusco'
        ),
        (
            'quito', 'EC', 66.00, 'USD',
            'https://www.budgetyourtrip.com/ecuador/quito'
        ),
        (
            'cartagena', 'CO', 212991.00, 'COP',
            'https://www.budgetyourtrip.com/colombia/cartagena'
        ),
        (
            'melbourne', 'AU', 299.00, 'AUD',
            'https://www.budgetyourtrip.com/australia/melbourne'
        )
)
-- This field uses destinations.currency_code. Omit Dakar and San José because
-- their local currencies have no EUR conversion in the recommendation engine;
-- omit Havana because BudgetYourTrip's local-currency symbol is ambiguous.
UPDATE destinations AS d
SET average_daily_cost = COALESCE(d.average_daily_cost, cost_data.average_daily_cost),
    average_daily_cost_source_name = CASE
        WHEN d.average_daily_cost IS NULL THEN 'BudgetYourTrip'
        ELSE d.average_daily_cost_source_name
    END,
    average_daily_cost_source_url = CASE
        WHEN d.average_daily_cost IS NULL THEN cost_data.source_url
        ELSE d.average_daily_cost_source_url
    END,
    average_daily_cost_verified_on = CASE
        WHEN d.average_daily_cost IS NULL THEN DATE '2026-12-03'
        ELSE d.average_daily_cost_verified_on
    END,
    updated_at = CURRENT_TIMESTAMP
FROM cost_data
WHERE d.slug = cost_data.slug
  AND d.country_code = cost_data.country_code
  AND d.currency_code = cost_data.currency_code;

WITH budget_profile_data (
    slug,
    country_code,
    level,
    typical_daily_cost,
    currency_code,
    assumptions,
    source_url,
    position
) AS (
    VALUES
        (
            'dakar', 'SN', 'low', 32.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/senegal/dakar', 0
        ),
        (
            'dakar', 'SN', 'medium', 77.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/senegal/dakar', 1
        ),
        (
            'dakar', 'SN', 'premium', 174.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/senegal/dakar', 3
        ),
        (
            'san-jose', 'CR', 'low', 48.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/costa-rica/san-jose', 0
        ),
        (
            'san-jose', 'CR', 'medium', 114.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/costa-rica/san-jose', 1
        ),
        (
            'san-jose', 'CR', 'premium', 292.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/costa-rica/san-jose', 3
        ),
        (
            'la-havane', 'CU', 'low', 30.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; la conversion locale affichée n’est pas reprise.',
            'https://www.budgetyourtrip.com/cuba/havana', 0
        ),
        (
            'la-havane', 'CU', 'medium', 82.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; la conversion locale affichée n’est pas reprise.',
            'https://www.budgetyourtrip.com/cuba/havana', 1
        ),
        (
            'la-havane', 'CU', 'premium', 237.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; la conversion locale affichée n’est pas reprise.',
            'https://www.budgetyourtrip.com/cuba/havana', 3
        ),
        (
            'cusco', 'PE', 'low', 25.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/peru/cusco', 0
        ),
        (
            'cusco', 'PE', 'medium', 65.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/peru/cusco', 1
        ),
        (
            'cusco', 'PE', 'premium', 168.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/peru/cusco', 3
        ),
        (
            'quito', 'EC', 'low', 27.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/ecuador/quito', 0
        ),
        (
            'quito', 'EC', 'medium', 66.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/ecuador/quito', 1
        ),
        (
            'quito', 'EC', 'premium', 163.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/ecuador/quito', 3
        ),
        (
            'cartagena', 'CO', 'low', 24.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/colombia/cartagena', 0
        ),
        (
            'cartagena', 'CO', 'medium', 67.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/colombia/cartagena', 1
        ),
        (
            'cartagena', 'CO', 'premium', 212.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/colombia/cartagena', 3
        ),
        (
            'melbourne', 'AU', 'low', 70.00, 'USD',
            'BudgetYourTrip « Budget » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/australia/melbourne', 0
        ),
        (
            'melbourne', 'AU', 'medium', 199.00, 'USD',
            'BudgetYourTrip « Mid-Range » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/australia/melbourne', 1
        ),
        (
            'melbourne', 'AU', 'premium', 638.00, 'USD',
            'BudgetYourTrip « Luxury » : point d’estimation publié en USD, par personne et par jour; pas une fourchette.',
            'https://www.budgetyourtrip.com/australia/melbourne', 3
        )
)
INSERT INTO destination_budget_profiles (
    id,
    destination_id,
    level,
    min_daily_cost,
    typical_daily_cost,
    max_daily_cost,
    currency_code,
    assumptions,
    source_name,
    source_url,
    verified_on,
    position,
    created_at,
    updated_at
)
SELECT
    gen_random_uuid(),
    d.id,
    budget_profile_data.level,
    NULL,
    budget_profile_data.typical_daily_cost,
    NULL,
    budget_profile_data.currency_code,
    budget_profile_data.assumptions,
    'BudgetYourTrip',
    budget_profile_data.source_url,
    DATE '2026-12-03',
    budget_profile_data.position,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM budget_profile_data
JOIN destinations AS d
    ON d.slug = budget_profile_data.slug
   AND d.country_code = budget_profile_data.country_code
ON CONFLICT (destination_id, level) DO UPDATE
SET min_daily_cost = NULL,
    typical_daily_cost = EXCLUDED.typical_daily_cost,
    max_daily_cost = NULL,
    currency_code = EXCLUDED.currency_code,
    assumptions = EXCLUDED.assumptions,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url,
    verified_on = EXCLUDED.verified_on,
    position = EXCLUDED.position,
    updated_at = CURRENT_TIMESTAMP
WHERE destination_budget_profiles.source_url IS NULL;
