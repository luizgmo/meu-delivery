/*
 * SGBD: MySQL
 * 
 * Este arquivo contém a definição da estrutura do banco de dados `delivery` (tabelas).
 */

DROP DATABASE IF EXISTS delivery;
CREATE DATABASE delivery;
USE delivery;


-- tabelas

create table prato (
	id int not null auto_increment,
	descricao varchar(40) not null,
    preco double(7, 2) not null,
    primary key (id)
);

create table cliente (
	id int not null auto_increment,
    nome varchar(40) not null,
    email varchar(80),
    ativo boolean default true,
    primary key (id)
);

create table pedido (
	id int not null auto_increment,
    cliente_id int not null,
    dt_criacao datetime not null,
    primary key (id)
);
alter table pedido add constraint fk_cliente foreign key (cliente_id) references cliente(id);

create table pedido_item (
	id int not null auto_increment,
    pedido_id int not null,
    prato_id int not null,
    quantidade int not null,
    primary key (id)
);
alter table pedido_item add constraint fk_pedido foreign key (pedido_id) references pedido(id);
alter table pedido_item add constraint fk_prato foreign key (prato_id) references prato(id);
alter table pedido_item add constraint ck_quantidade check (quantidade > 0);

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
