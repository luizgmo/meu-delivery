USE delivery;

ALTER TABLE prato ADD COLUMN imagem_url VARCHAR(1024);
ALTER TABLE pedido
    ADD COLUMN status VARCHAR(30),
    ADD COLUMN codigo_acompanhamento VARCHAR(36) UNIQUE,
    ADD COLUMN identificador_envio VARCHAR(36) UNIQUE,
    ADD COLUMN nome VARCHAR(40),
    ADD COLUMN telefone VARCHAR(11),
    ADD COLUMN cep VARCHAR(8),
    ADD COLUMN logradouro VARCHAR(120),
    ADD COLUMN numero VARCHAR(20),
    ADD COLUMN bairro VARCHAR(80),
    ADD COLUMN cidade VARCHAR(80),
    ADD COLUMN uf VARCHAR(2),
    ADD COLUMN complemento VARCHAR(120);
ALTER TABLE pedido_item ADD COLUMN preco_registrado DOUBLE;

UPDATE prato SET imagem_url = '/fotos/frango.jpg' WHERE descricao = 'Marmita de frango' AND imagem_url IS NULL;
UPDATE prato SET imagem_url = '/fotos/carne.jpg' WHERE descricao = 'Marmita de carne' AND imagem_url IS NULL;
UPDATE prato SET imagem_url = '/fotos/vegetariana.jpg' WHERE descricao = 'Marmita vegetariana' AND imagem_url IS NULL;
UPDATE prato SET imagem_url = '/fotos/peixe.jpg' WHERE descricao = 'Marmita de peixe' AND imagem_url IS NULL;
