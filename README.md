# Sistema de PDV Profissional (Backend & Frontend)

Este é um sistema completo de Ponto de Venda (PDV) desenvolvido com Node.js no backend e React no frontend, totalmente containerizado com Docker.

## 🚀 Como Rodar o Projeto

A maneira mais simples e recomendada de rodar o sistema é utilizando o **Docker Compose**, que já configura o banco de dados, o backend e o frontend automaticamente.

### Pré-requisitos
- [Docker](https://www.docker.com/products/docker-desktop/) instalado e rodando.
- [Docker Compose](https://docs.docker.com/compose/install/) (geralmente já vem com o Docker Desktop).

### Passo a Passo

1. **Clone o repositório** (ou certifique-se de estar na pasta raiz do projeto).
2. **Suba os containers:**
   No terminal, dentro da pasta raiz do projeto, execute:
   ```bash
   docker compose up -d --build
   ```
3. **Acesse o sistema:**
   - **Frontend:** [http://localhost:8080](http://localhost:8080)
   - **Backend (API):** [http://localhost:3000/api](http://localhost:3000/api)

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** com Express
- **Prisma ORM** para manipulação do banco de dados
- **SQLite** (banco de dados local e leve)
- **JWT** para autenticação segura

### Frontend
- **React 18** com Vite
- **TypeScript**
- **TailwindCSS** para estilização premium
- **Lucide React** para ícones
- **Zustand** para gerenciamento de estado

---

## 📂 Estrutura de Pastas

- `/backend`: API REST, modelos do banco de dados e lógica de negócio.
- `/frontend`: Interface do usuário, telas de venda, mesas e dashboard.
- `docker-compose.yml`: Arquivo de orquestração para rodar ambos os serviços.

---

## 🔐 Acesso Padrão

Caso o sistema solicite login inicial:
- **Usuário:** `admin@admin.com` (ou o e-mail cadastrado)
- **Senha:** `admin123` (ou a senha definida no seed)

---

## 📝 Notas de Manutenção

- **Banco de Dados:** O banco SQLite fica persistido na pasta `./backend/data/pdv.sqlite`. Se você precisar resetar o sistema, basta apagar esse arquivo (com os containers desligados).
- **Atualizações:** Sempre que houver mudanças no código fonte, rode `docker compose up -d --build` para garantir que as imagens sejam reconstruídas com as versões mais recentes.

---

Desenvolvido com ❤️ por Antigravity.
