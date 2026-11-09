-- Correct factual arrival-point metadata and make out-of-city highlights explicit.
-- The remaining four-tier budget profiles are unchanged: the comparable public
-- benchmark found during review provides three traveler-spend point estimates,
-- not four sourced min/typical/max ranges for the agreed basket.

-- BudgetYourTrip reports an all-traveler daily average of 1,768 DKK for
-- Copenhagen, including accommodation, meals, local transport, and sightseeing
-- (page updated 2026-10-30). This replaces the incompatible 170 DKK value only;
-- the four tier profiles are not inferred from that single average.
-- Source: https://www.budgetyourtrip.com/denmark/copenhagen
UPDATE destinations
SET average_daily_cost = 1768,
    updated_at = now()
WHERE slug = 'copenhague'
  AND currency_code = 'DKK'
  AND average_daily_cost = 170;

UPDATE destination_arrival_points AS arrival
SET kind = 'train_station',
    access_note = 'Le plan officiel de la gare repère les accès Shinkansen, les portillons du métro et les arrêts de bus urbains. Repérez votre sortie et votre correspondance avant de poursuivre vers votre hébergement.',
    source_name = 'West Japan Railway Company — JR West',
    source_url = 'https://www.westjr.co.jp/global/en/timetable/pdf/station_kyoto.pdf',
    verified_on = DATE '2026-10-30',
    updated_at = now()
FROM destinations AS destination
WHERE arrival.destination_id = destination.id
  AND destination.slug = 'kyoto'
  AND lower(btrim(arrival.name)) IN ('gare de kyoto', 'kyoto station')
  AND arrival.kind = 'airport';

DELETE FROM destination_tags AS association
USING destinations AS destination, tags AS tag
WHERE association.destination_id = destination.id
  AND association.tag_id = tag.id
  AND destination.slug = 'bergen'
  AND tag.slug = 'froid'
  AND association.source = 'manual';

UPDATE destination_highlights AS highlight
SET short_description = 'Les pyramides et le Sphinx du plateau de Gizeh offrent une visite archéologique majeure, à planifier comme une excursion depuis Le Caire.',
    updated_at = now()
FROM destinations AS destination
WHERE highlight.destination_id = destination.id
  AND destination.slug = 'le-caire'
  AND highlight.name = 'Pyramides de Gizeh'
  AND highlight.short_description =
      'Le grand incontournable du Caire, entre pyramides, sphinx et horizon désertique aux portes de la ville.';

UPDATE destination_highlights AS highlight
SET location_note = concat_ws(
        ' ',
        NULLIF(btrim(highlight.location_note), ''),
        scope.scope_note
    ),
    updated_at = now()
FROM destinations AS destination,
     (VALUES
         ('reykjavik', 'Blue Lagoon',
          'Excursion hors de Reykjavik, sur la péninsule de Reykjanes ; prévoir un transfert dédié.'),
         ('bali', 'Rizières de Tegallalang',
          'Excursion au nord d’Ubud ; le trajet et les conditions d’accès varient selon le lieu de départ.'),
         ('zanzibar', 'Nungwi',
          'Lieu situé au nord de l’île d’Unguja ; prévoir le déplacement depuis votre zone de séjour.'),
         ('auckland', 'Waiheke Island',
          'Île distincte du centre d’Auckland, accessible par ferry ; vérifier l’itinéraire et les horaires du jour.'),
         ('le-caire', 'Pyramides de Gizeh',
          'Site situé à Gizeh, hors du centre du Caire ; excursion nécessitant un trajet dédié.'),
         ('le-cap', 'Cape Point',
          'Excursion éloignée du centre du Cap ; prévoir le trajet et vérifier les conditions d’accès au parc.'),
         ('luang-prabang', 'Kuang Si',
          'Cascade en dehors du centre de Luang Prabang ; excursion à organiser avec un trajet dédié.'),
         ('naples', 'Pompéi',
          'Site archéologique situé hors de Naples ; excursion à organiser avec un trajet régional.')
     ) AS scope(destination_slug, highlight_name, scope_note)
WHERE highlight.destination_id = destination.id
  AND destination.slug = scope.destination_slug
  AND highlight.name = scope.highlight_name
  AND position(scope.scope_note IN coalesce(highlight.location_note, '')) = 0;
