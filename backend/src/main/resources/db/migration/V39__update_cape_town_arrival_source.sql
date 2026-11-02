-- Correction éditoriale du seul point d’arrivée du Cap amorcé par V38.
-- Source consultée le 2026-10-30 ; accessibilité du lien confirmée par Gabriel.
-- Aucun trajet, horaire, tarif ou service actif n’est garanti.
DO $arrival_v39$
DECLARE
    changed INTEGER;
BEGIN
    UPDATE destination_arrival_points p
    SET source_name = 'Cape Town Tourism',
        source_url = 'https://www.capetown.travel/dont-fall-for-these-airport-transfer-scams/',
        access_note = 'Cape Town Tourism conseille de réserver son transfert auprès d’un prestataire reconnu et indique un comptoir de taxis autorisés dans le terminal. Vérifiez les modalités auprès des opérateurs avant le départ.',
        verified_on = DATE '2026-10-30',
        updated_at = CURRENT_TIMESTAMP
    FROM destinations d
    WHERE p.destination_id = d.id
      AND d.slug = 'le-cap' AND d.country_code = 'ZA'
      AND p.id = 'd26d1b1c-8b8e-5a67-b129-f401a8abc801'::uuid
      AND p.kind = 'airport'
      AND p.name = 'Aéroport international du Cap'
      AND p.code IS NULL AND p.published = TRUE AND p.position = 0
      AND p.source_name = 'Airports Company South Africa'
      AND p.source_url = 'https://www.airports.co.za/airports/cape-town-international-airport/transport/public-transport'
      AND p.access_note = 'Le site de l’aéroport présente les navettes et les taxis autorisés. Utilisez les comptoirs de transport officiels ; l’exploitant recommande de ne pas accepter les sollicitations de chauffeurs dans le terminal.'
      AND p.verified_on = DATE '2026-10-30';
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed <> 1 THEN
        RAISE EXCEPTION 'V39 : point du Cap absent ou différent de V38 ; aucune correction conservée.';
    END IF;
END;
$arrival_v39$;
