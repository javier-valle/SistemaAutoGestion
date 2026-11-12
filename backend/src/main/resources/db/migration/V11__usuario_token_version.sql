-- V11: token_version en usuario para revocación JWT
ALTER TABLE usuario ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;

-- Índice opcional para búsquedas por token_version (no crítico, omitir si no se filtra por él)
-- CREATE INDEX IF NOT EXISTS idx_usuario_token_version ON usuario(token_version);