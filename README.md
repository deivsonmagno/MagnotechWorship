# Magnotech Worship

Sistema profissional de gestão para ministérios de louvor e bandas de igreja.

## 🚀 Tecnologias

- **Framework:** Next.js 15 (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS + Shadcn/UI
- **Banco de Dados:** Supabase (PostgreSQL + Auth + RLS)
- **Componentes de UI:** Lucide React, Radix UI

## 📋 Funcionalidades

- **Dashboard Inteligente:** KPIs em tempo real e visão geral do ministério.
- **Gestão de Integrantes:** Cadastro completo de músicos e status.
- **Escalas Dinâmicas:** Criação e visualização de escalas por evento.
- **Controle de Presença:** Registro de assiduidade e pontualidade.
- **Relatórios:** Visão analítica de escalas e presenças.
- **RBAC (Controle de Acesso):** Níveis de permissão diferenciados (Super Admin, Admin, Líder, Visualizador).

## 🛠️ Configuração Local

1.  **Clone o repositório:**
    ```bash
    git clone [url-do-repositorio]
    cd [nome-da-pasta]
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as variáveis de ambiente:**
    - Crie um arquivo `.env.local` baseado no `.env.example`.
    - Adicione suas credenciais do Supabase (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

4.  **Execute o servidor de desenvolvimento:**
    ```bash
    npm run dev
    ```

## 🔐 Níveis de Acesso

- **Super Admin:** Acesso total a todas as configurações e módulos.
- **Administrador:** Gestão completa de integrantes, eventos e escalas.
- **Líder:** Gestão operacional (escalas e presenças) e visualização de relatórios.
- **Visualizador:** Acesso apenas para consulta às escalas e presença.

## 📄 Licença

Este projeto é desenvolvido pela Magnotech Solutions.
# MagnotechWorship
