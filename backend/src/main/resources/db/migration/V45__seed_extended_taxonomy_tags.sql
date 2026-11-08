-- V45__seed_extended_taxonomy_tags.sql
-- Ajout des 16 nouveaux descripteurs taxonomiques (logistique, santé, extensions)

INSERT INTO tags (id, name, slug, category, description, created_at, updated_at) VALUES
-- Mobilité Locale & Logistique de Déplacement
(gen_random_uuid(), 'Sans voiture', 'sans-voiture-faisable', 'mobility', 'Réseau dense de transports collectifs ou configuration piétonne intégrale.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Véhicule indispensable', 'vehicule-indispensable', 'mobility', 'Usage obligatoire d''un véhicule motorisé pour explorer la destination.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Réseau cyclable aménagé', 'reseau-cyclable-amenage', 'mobility', 'Voies vertes continues, pistes cyclables protégées et services dédiés.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Train direct (bas carbone)', 'accessible-en-train-direct', 'mobility', 'Accessible directement en transport ferroviaire depuis les hubs continentaux.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Accessibilité Universelle & Santé Pratique
(gen_random_uuid(), 'Accessibilité PMR', 'accessibilite-pmr', 'accessibility', 'Infrastructures adaptées et cheminements de plain-pied pour fauteuils roulants.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Standard médical avancé', 'standard-medical-avance', 'health', 'Tissu hospitalier de haute technicité et secours d''urgence certifiés.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Zone sans paludisme', 'zone-sans-paludisme', 'health', 'Territoire tropical exempt de transmission endémique de malaria.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Extensions : Contraintes pratiques
(gen_random_uuid(), 'Connectivité nomade', 'connectivite-nomade', 'constraint', 'Couverture télécom très haut débit stable pour le télétravail.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Faible décalage horaire', 'faible-decalage-horaire', 'constraint', 'Écart inférieur ou égal à deux heures, limitant le jetlag.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Formalités d''entrée simplifiées', 'formalites-entree-simplifiees', 'constraint', 'Accès sans visa préalable complexe (exemption, e-Visa, Visa on arrival).', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Extensions : Activités & Intérêts (reprise de ta catégorie 'activity')
(gen_random_uuid(), 'Œnotourisme', 'oenotourisme', 'activity', 'Terroirs viticoles, dégustations et activités liées à la viticulture.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Astrotourisme', 'astrotourisme', 'activity', 'Ciel nocturne préservé pour l’observation des étoiles et phénomènes célestes.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Agritourisme et rural', 'agritourisme-rural', 'activity', 'Immersion dans les exploitations agricoles et traditions paysannes.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Extensions : Ambiance & Style de voyage (reprise de ta catégorie 'ambiance')
(gen_random_uuid(), 'Écotourisme certifié', 'ecotourisme-certifie', 'ambiance', 'Destinations appliquant des référentiels de durabilité environnementale audités.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(gen_random_uuid(), 'Déconnexion digitale', 'deconnexion-digitale', 'ambiance', 'Zones blanches ou politiques de rupture stricte avec le réseau.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Extensions : Rythme & Format de séjour
(gen_random_uuid(), 'Séjour insulaire', 'sejour-insulaire', 'rhythm', 'Territoire insulaire fermé avec sa propre dynamique géographique et logistique.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    updated_at = CURRENT_TIMESTAMP;
