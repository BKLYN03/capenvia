-- Sprint 5
-- Normalisation des budgets de démonstration.
--
-- Hypothèse :
-- average_daily_cost représente un budget journalier moyen dans la devise locale,
-- pour un voyageur modéré/confortable, hors vol international.
--
-- Objectif :
-- éviter les valeurs incohérentes du type 95 JPY/jour ou 55 MAD/jour.

UPDATE destinations
SET
    average_daily_cost = 75,
    currency_code = 'EUR',
    budget_level = 'medium',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'lisbonne';

UPDATE destinations
SET
    average_daily_cost = 15000,
    currency_code = 'JPY',
    budget_level = 'medium',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'kyoto';

UPDATE destinations
SET
    average_daily_cost = 600,
    currency_code = 'MAD',
    budget_level = 'low',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'marrakech';

UPDATE destinations
SET
    average_daily_cost = 26000,
    currency_code = 'ISK',
    budget_level = 'high',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'reykjavik';

UPDATE destinations
SET
    average_daily_cost = 120,
    currency_code = 'CAD',
    budget_level = 'medium',
    updated_at = CURRENT_TIMESTAMP
WHERE slug = 'montreal';
