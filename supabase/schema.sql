-- Banco de dados - Sistema de Controle de Estoque e Fornecedores
-- Aluna: Ash Machado Costa

-- 1. Tabela de perfis de acesso (admin e usuario)
CREATE TABLE IF NOT EXISTS perfis (
  id_perfil SERIAL PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  perfil VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (perfil IN ('admin', 'usuario')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 2. Tabela de fornecedores
CREATE TABLE IF NOT EXISTS fornecedores (
  id_fornecedor SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  documento VARCHAR(30) NOT NULL,
  telefone VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. Tabela de categorias de produtos
CREATE TABLE IF NOT EXISTS categorias_produtos (
  id_categoria_produto SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT DEFAULT '',
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Tabela de produtos
CREATE TABLE IF NOT EXISTS produtos (
  id_produto SERIAL PRIMARY KEY,
  id_fornecedor INT NOT NULL,
  id_categoria_produto INT NOT NULL,
  nome VARCHAR(150) NOT NULL,
  quantidade INT NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  estoque_minimo INT NOT NULL DEFAULT 5 CHECK (estoque_minimo >= 0),
  preco NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (preco >= 0),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (id_fornecedor) REFERENCES fornecedores(id_fornecedor) ON DELETE RESTRICT,
  FOREIGN KEY (id_categoria_produto) REFERENCES categorias_produtos(id_categoria_produto) ON DELETE RESTRICT
);

-- 5. Tabela de movimentacoes de estoque
CREATE TABLE IF NOT EXISTS movimentacoes_estoques (
  id_movimentacao_estoque SERIAL PRIMARY KEY,
  id_produto INT NOT NULL,
  user_id UUID NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  quantidade INT NOT NULL CHECK (quantidade > 0),
  data_movimentacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  observacao TEXT DEFAULT '',
  FOREIGN KEY (id_produto) REFERENCES produtos(id_produto) ON DELETE RESTRICT,
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT
);

-- Funcao auxiliar para verificar se o usuario logado eh admin
CREATE OR REPLACE FUNCTION public.eh_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfis
    WHERE user_id = auth.uid()
      AND perfil = 'admin'
  );
$$;

-- Trigger: cria o perfil automaticamente quando um usuario se cadastra
-- O primeiro usuario cadastrado vira admin; os proximos viram usuario comum
CREATE OR REPLACE FUNCTION public.criar_perfil_novo_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_perfis INT;
  perfil_inicial VARCHAR(20);
BEGIN
  SELECT COUNT(*) INTO total_perfis FROM public.perfis;

  IF total_perfis = 0 THEN
    perfil_inicial := 'admin';
  ELSE
    perfil_inicial := 'usuario';
  END IF;

  INSERT INTO public.perfis (user_id, nome, perfil)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    perfil_inicial
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.criar_perfil_novo_usuario();

-- Trigger: atualiza a quantidade do produto ao registrar entrada ou saida
CREATE OR REPLACE FUNCTION public.atualizar_estoque_apos_movimentacao()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  saldo_atual INT;
BEGIN
  SELECT quantidade INTO saldo_atual
  FROM public.produtos
  WHERE id_produto = NEW.id_produto
  FOR UPDATE;

  IF saldo_atual IS NULL THEN
    RAISE EXCEPTION 'Produto nao encontrado.';
  END IF;

  IF NEW.tipo = 'saida' AND saldo_atual < NEW.quantidade THEN
    RAISE EXCEPTION 'Estoque insuficiente. Disponivel: %', saldo_atual;
  END IF;

  IF NEW.tipo = 'entrada' THEN
    UPDATE public.produtos
    SET quantidade = quantidade + NEW.quantidade
    WHERE id_produto = NEW.id_produto;
  ELSE
    UPDATE public.produtos
    SET quantidade = quantidade - NEW.quantidade
    WHERE id_produto = NEW.id_produto;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_atualizar_estoque ON public.movimentacoes_estoques;
CREATE TRIGGER trg_atualizar_estoque
  BEFORE INSERT ON public.movimentacoes_estoques
  FOR EACH ROW EXECUTE PROCEDURE public.atualizar_estoque_apos_movimentacao();

-- Politicas de seguranca no banco (RLS)
ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias_produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimentacoes_estoques ENABLE ROW LEVEL SECURITY;

-- Perfis: usuario ve o proprio perfil; admin ve e altera todos
DROP POLICY IF EXISTS "perfis_select" ON perfis;
CREATE POLICY "perfis_select"
  ON perfis FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.eh_admin());

DROP POLICY IF EXISTS "perfis_update_admin" ON perfis;
CREATE POLICY "perfis_update_admin"
  ON perfis FOR UPDATE
  TO authenticated
  USING (public.eh_admin())
  WITH CHECK (public.eh_admin());

-- Fornecedores: autenticados consultam; apenas admin gerencia
DROP POLICY IF EXISTS "fornecedores_select" ON fornecedores;
CREATE POLICY "fornecedores_select"
  ON fornecedores FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "fornecedores_admin_insert" ON fornecedores;
CREATE POLICY "fornecedores_admin_insert"
  ON fornecedores FOR INSERT
  TO authenticated
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "fornecedores_admin_update" ON fornecedores;
CREATE POLICY "fornecedores_admin_update"
  ON fornecedores FOR UPDATE
  TO authenticated
  USING (public.eh_admin())
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "fornecedores_admin_delete" ON fornecedores;
CREATE POLICY "fornecedores_admin_delete"
  ON fornecedores FOR DELETE
  TO authenticated
  USING (public.eh_admin());

-- Categorias: autenticados consultam; apenas admin gerencia
DROP POLICY IF EXISTS "categorias_select" ON categorias_produtos;
CREATE POLICY "categorias_select"
  ON categorias_produtos FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "categorias_admin_insert" ON categorias_produtos;
CREATE POLICY "categorias_admin_insert"
  ON categorias_produtos FOR INSERT
  TO authenticated
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "categorias_admin_update" ON categorias_produtos;
CREATE POLICY "categorias_admin_update"
  ON categorias_produtos FOR UPDATE
  TO authenticated
  USING (public.eh_admin())
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "categorias_admin_delete" ON categorias_produtos;
CREATE POLICY "categorias_admin_delete"
  ON categorias_produtos FOR DELETE
  TO authenticated
  USING (public.eh_admin());

-- Produtos: autenticados consultam; apenas admin gerencia
DROP POLICY IF EXISTS "produtos_select" ON produtos;
CREATE POLICY "produtos_select"
  ON produtos FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "produtos_admin_insert" ON produtos;
CREATE POLICY "produtos_admin_insert"
  ON produtos FOR INSERT
  TO authenticated
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "produtos_admin_update" ON produtos;
CREATE POLICY "produtos_admin_update"
  ON produtos FOR UPDATE
  TO authenticated
  USING (public.eh_admin())
  WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "produtos_admin_delete" ON produtos;
CREATE POLICY "produtos_admin_delete"
  ON produtos FOR DELETE
  TO authenticated
  USING (public.eh_admin());

-- Movimentacoes: autenticados consultam e registram no proprio user_id; apenas admin exclui
DROP POLICY IF EXISTS "movimentacoes_select" ON movimentacoes_estoques;
CREATE POLICY "movimentacoes_select"
  ON movimentacoes_estoques FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "movimentacoes_insert" ON movimentacoes_estoques;
CREATE POLICY "movimentacoes_insert"
  ON movimentacoes_estoques FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "movimentacoes_admin_delete" ON movimentacoes_estoques;
CREATE POLICY "movimentacoes_admin_delete"
  ON movimentacoes_estoques FOR DELETE
  TO authenticated
  USING (public.eh_admin());

-- Dados iniciais para testes
INSERT INTO fornecedores (nome, documento, telefone, email, ativo) VALUES
  ('TechDistribuidora Brasil Ltda', '12.345.678/0001-90', '(31) 3344-5500', 'contato@techdistribuidora.com.br', TRUE),
  ('Papelaria & Suprimentos Minas', '23.456.789/0001-01', '(31) 3211-8890', 'vendas@suprimentosminas.com.br', TRUE),
  ('LogiPack Embalagens Industriais', '34.567.890/0001-12', '(11) 4002-7711', 'comercial@logipack.com.br', TRUE);

INSERT INTO categorias_produtos (nome, descricao, ativo) VALUES
  ('Informática', 'Periféricos, cabos, monitores e acessórios de TI', TRUE),
  ('Escritório', 'Papelaria, cadernos, canetas e itens administrativos', TRUE),
  ('Embalagens', 'Caixas de papelão, fitas adesivas e plástico bolha', TRUE);

INSERT INTO produtos (id_fornecedor, id_categoria_produto, nome, quantidade, estoque_minimo, preco, ativo) VALUES
  (1, 1, 'Mouse Óptico Sem Fio', 28, 10, 89.90, TRUE),
  (1, 1, 'Teclado Mecânico ABNT2', 4, 8, 249.90, TRUE),
  (1, 1, 'Cabo HDMI 2.0 2m', 35, 12, 34.50, TRUE),
  (2, 2, 'Resma Papel A4 500 Folhas', 6, 15, 29.90, TRUE),
  (2, 2, 'Caixa Caneta Esferográfica Azul (50 un)', 19, 8, 42.00, TRUE),
  (3, 3, 'Caixa Papelão 40x30x20cm (Pacote 20 un)', 3, 10, 68.00, TRUE);
