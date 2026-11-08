LOCK TABLE admin_users IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO admin_users (username, password_hash, active)
SELECT
    'capenvia_super-admin',
    '$2a$12$6SNo4G0g1SkdZWTqMXCyOe.4JixREClYll/ZcrxwWqNMd4dGleAy6',
    true
WHERE NOT EXISTS (
    SELECT 1 FROM admin_users
);
