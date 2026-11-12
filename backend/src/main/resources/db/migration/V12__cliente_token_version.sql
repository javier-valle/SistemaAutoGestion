-- V12: token_version en cliente para revocar el JWT del portal al cerrar sesión.
-- Antes el logout solo borraba el token del navegador: el JWT seguía siendo
-- válido hasta su expiración. Ahora el token lleva el claim tv y el filtro lo
-- compara con esta columna; al cerrar sesión se incrementa y los tokens
-- emitidos antes dejan de aceptarse.
ALTER TABLE cliente ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
