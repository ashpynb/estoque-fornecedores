# EstoquePro — Sistema de Controle de Estoque e Fornecedores

Projeto individual desenvolvido para a disciplina de **Desenvolvimento Front-end — Etapa 2** (Tema 08 — Ash Machado Costa).

## Arquitetura e Tecnologias
- **Frontend:** React + Vite + Tailwind CSS + Lucide Icons
- **Roteamento:** React Router DOM (`BrowserRouter`, rotas aninhadas com `Layout`/`Outlet`, `RotaProtegida` e `RotaAdmin`)
- **Dados remotos e cache:** TanStack Query (`useQuery`, `useMutation` e invalidação automática)
- **Backend / Banco de Dados / Auth:** Supabase (PostgreSQL + Supabase Auth + RLS — Row Level Security)
- **Publicação:** Vercel

## Estrutura do Banco de Dados (5 tabelas)
1. `perfis(id_perfil, user_id, nome, perfil, created_at)`
2. `fornecedores(id_fornecedor, nome, documento, telefone, email, ativo)`
3. `categorias_produtos(id_categoria_produto, nome, descricao, ativo)`
4. `produtos(id_produto, id_fornecedor, id_categoria_produto, nome, quantidade, estoque_minimo, preco, ativo)`
5. `movimentacoes_estoques(id_movimentacao_estoque, id_produto, user_id, tipo, quantidade, data_movimentacao, observacao)`

## Perfis e Permissões (Frontend + RLS no Supabase)
- **Administrador (`admin`):** gerencia fornecedores, categorias, produtos, movimentações e perfis de usuários.
- **Usuário comum (`usuario`):** consulta o painel e os produtos em estoque e registra movimentações autorizadas (entradas e saídas), com atualização automática de saldo por trigger no banco.

## Como executar localmente
1. Crie um projeto no [Supabase](https://supabase.com/) e execute o script [`supabase/schema.sql`](supabase/schema.sql) no **SQL Editor**.
2. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Instale as dependências e rode o servidor:
   ```bash
   npm install
   npm run dev
   ```
