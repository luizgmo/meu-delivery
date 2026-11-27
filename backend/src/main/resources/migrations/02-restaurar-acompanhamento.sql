USE delivery;

-- Bases criadas enquanto o acompanhamento estava desativado podem precisar da coluna.
SET @ddl = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE() AND table_name = 'pedido' AND column_name = 'codigo_acompanhamento'
    ),
    'SELECT 1',
    'ALTER TABLE pedido ADD COLUMN codigo_acompanhamento VARCHAR(36) UNIQUE'
);
PREPARE restaurar FROM @ddl;
EXECUTE restaurar;
DEALLOCATE PREPARE restaurar;

UPDATE pedido
SET codigo_acompanhamento = LOWER(HEX(RANDOM_BYTES(18)))
WHERE identificador_envio IS NOT NULL AND codigo_acompanhamento IS NULL;
