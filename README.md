# Meu Delivery

Aplicação de delivery de marmitas baseada no projeto [Loja Web](https://github.com/luizgmo/lojaweb) da disciplina. O backend usa Spring Boot, Java 21, Spring Data JPA, Thymeleaf e MySQL. O frontend usa Angular com componentes standalone.

## Como rodar

O MySQL local usa a base `delivery`. A porta padrão é 3307, com as credenciais configuradas em `backend/src/main/resources/application.properties`. É possível sobrescrever a URL, o usuário e a senha com `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` e `SPRING_DATASOURCE_PASSWORD`.

Para uma **base nova ou descartável**, execute a partir de `backend/`:

```sh
./database-reset.sh
```

O script recria a base e carrega dados de demonstração. Se o MySQL usa a porta 3306, rode `schema.sql` e `data.sql` com o cliente MySQL nessa porta e ajuste `SPRING_DATASOURCE_URL`.

Para uma **base existente** na versão anterior, aplique uma vez a migração incremental, a partir de `backend/`:

```sh
mysql --protocol=tcp -h 127.0.0.1 -P 3307 -u root -p < src/main/resources/migrations/01-cardapio-publico.sql
```

Para uma base que já recebeu a versão com checkout de visitante, execute também `migrations/02-restaurar-acompanhamento.sql` para recuperar o link dos pedidos feitos enquanto o acompanhamento esteve desativado. Rode o script com o mesmo comando MySQL acima, substituindo o nome do arquivo.

Os pedidos antigos ficam com **Sem status**. Para itens antigos sem preço registrado, o total mantém o cálculo original usando o preço atual do prato. Pedidos novos guardam o preço unitário no momento da criação.

Inicie o backend com uma conta da cozinha configurada no ambiente:

```sh
cd backend
export DELIVERY_ADMIN_USER=cozinha
read -rs -p 'Senha da cozinha: ' DELIVERY_ADMIN_PASSWORD
export DELIVERY_ADMIN_PASSWORD
./gradlew bootRun
```

Sem as duas variáveis, as rotas administrativas continuam protegidas e o cardápio público pode ser usado. O backend roda em `http://localhost:8080`.

Em outro terminal, inicie o frontend:

```sh
cd frontend
npm ci
npm start
```

Abra `http://localhost:4200`. O servidor de desenvolvimento encaminha as requisições para o backend usando `frontend/proxy.conf.json`. Ao hospedar o build do Angular, sirva `/api/**`, `/login` e `/logout` pelo Spring na mesma origem do Angular e configure fallback para `index.html` nas rotas do frontend. Para expor também as páginas Thymeleaf nessa origem, encaminhe as rotas legadas do Spring, como `/cliente/**`, `/prato/**` e `/pedido/**`, além de seus recursos estáticos.

## Fluxo de demonstração

1. Abra **Fazer pedido**, escolha marmitas e confirme pelo carrinho usando dados de entrega fictícios.
2. Confira o resumo e abra **Acompanhar pedido**. Guarde o link privado.
3. Abra **Cozinha**, entre com a conta administrativa e localize o novo pedido.
4. Avance de **Recebido** para **Em preparo**. Recarregue o link privado para ver a mudança.

A API pública usa `GET /api/prato/cardapio`, `POST /api/pedido/visitante` e `GET /api/pedido/acompanhar/{codigo}`. A API da cozinha mantém `/api/prato`, `/api/cliente` e `/api/pedido`, incluindo a criação e a exclusão administrativas de pedidos. O status é atualizado por `PUT /api/pedido/{id}/status`.

## Fotografias dos pratos

As fotos de demonstração ficam em `frontend/public/fotos/`. Elas foram redimensionadas para uso na web e mantêm as licenças indicadas abaixo. No cadastro de pratos, é possível informar um arquivo em `/fotos/` ou uma URL HTTPS de uma fotografia.

| Prato | Fotografia e autoria | Licença |
| --- | --- | --- |
| Frango | [Prato com arroz e feijão e frango grelhado](https://commons.wikimedia.org/wiki/File:Prato_com_arroz_e_feij%C3%A3o,_frango_grelhado,_batata_frita,_salada_e_ovo_frito_como_adicionais.jpg), Tet | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Carne | [Roast steak and Rice on the Plate](https://commons.wikimedia.org/wiki/File:Roast_steak_and_Rice_on_the_Plate.jpg), Brassluff | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Vegetariana | [Rice, beans and green vegetables](https://commons.wikimedia.org/wiki/File:Rice,_beans_and_green_vegetables.jpg), BlessNathan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Peixe | [Fish Curry Rice plate](https://commons.wikimedia.org/wiki/File:Fish_Curry_Rice_plate_(25187626874).jpg), goanfishcurryrice3 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |

## Testes

```sh
# Em backend/, com o MySQL configurado
./gradlew test

# Em frontend/
npm test -- --watch=false
npm run build
```
