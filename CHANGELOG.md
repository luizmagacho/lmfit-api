# Changelog

## 1.0.3

- Nova rota `PATCH /tenants/current/identity`: nome, endereço (`<slug>.kivoni.com.br`) e título do catálogo, só da loja do login. Endereços antigos continuam funcionando.

## 1.0.2

- Cadastro de subcategorias/marcas por lojista (`/store-categories`) e leitura pública (`/public/catalog/store-categories`).
- Produto passa a aceitar `storeCategoryId`.
- Sem migração: produtos existentes continuam sem subcategoria.

## 1.0.1

- Preço de atacado vazio ou zerado passa a usar o preço normal (catálogo, carrinho e pedido não saem mais com R$ 0,00).
- Versionamento por PR.

## 1.0.0

- Base em produção antes do versionamento (tag `v1.0.0`).
