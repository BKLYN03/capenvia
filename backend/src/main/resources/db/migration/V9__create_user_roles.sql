-- Sprint 6
-- Ajout des rôles utilisateur pour préparer l'authentification V1.
--
-- Rôles prévus :
-- USER  : utilisateur final connecté
-- ADMIN : administrateur / éditeur back-office
--
-- Les rôles sont séparés de la table users pour permettre plusieurs rôles
-- par utilisateur et garder une évolution simple.

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    PRIMARY KEY (user_id, role)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);
