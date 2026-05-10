# PDV API - Sistema de Ponto de Venda

Esta é a API completa para um sistema de Ponto de Venda (PDV), desenvolvida com Node.js, Express, Prisma ORM e SQLite. Ela foi projetada para estabelecimentos como alimentação, mercados, lanchonetes e açougues, suportando vendas tanto por unidade quanto por peso (KG/LITRO).

## Tecnologias Utilizadas

- **Node.js** com **Express**
- **SQLite** para persistência de dados
- **Prisma ORM** para manipulação do banco de dados e migrações
- **JWT** (JSON Web Token) para autenticação
- **Bcrypt.js** para encriptação de senhas
- **Docker** e **Docker Compose** para containerização

## Requisitos

- Node.js v18 ou superior
- npm ou yarn
- Docker e Docker Compose (Opcional, mas recomendado)

---

## Como rodar localmente (Sem Docker)

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz do projeto (ou copie o `.env.example`):
   ```bash
   PORT=3000
   DATABASE_URL="file:../data/pdv.sqlite"
   JWT_SECRET="sua_chave_secreta_aqui"
   ```

3. Execute as migrações do banco de dados (o banco será criado na pasta `data`):
   ```bash
   npx prisma migrate dev
   ```

4. Popule o banco com dados iniciais (admin, categorias, configurações, produtos base):
   ```bash
   npm run seed
   ```

5. Inicie o servidor:
   ```bash
   npm start
   # ou para modo de desenvolvimento com hot-reload:
   npm run dev
   ```

A API estará disponível em `http://localhost:3000`.

---

## Como rodar com Docker

1. Certifique-se de que a porta 3000 está livre no seu host.
2. Na raiz do projeto, execute:
   ```bash
   docker-compose up --build
   ```
O Docker irá instalar as dependências, gerar o cliente do Prisma e iniciar a API na porta 3000.
Os dados do banco SQLite serão persistidos automaticamente usando um volume local apontado para a pasta `./data`.

---

## Acesso Padrão (Criado via Seed)

Para iniciar o uso do sistema, utilize o login abaixo:

- **E-mail:** `admin@pdv.com`
- **Senha:** `123456`

---

## Fluxo Básico de Operação

### 1. Fazer Login
Faça uma requisição `POST /api/auth/login` informando o e-mail e senha. O token JWT recebido deve ser enviado no header `Authorization: Bearer <token>` em todas as outras requisições.

### 2. Abrir o Caixa
Nenhuma venda pode ser feita sem um caixa aberto.
Faça um `POST /api/caixa/abrir`:
```json
{
  "valorInicial": 150.00
}
```

### 3. Venda por Unidade ou Peso (KG)
Os produtos são cadastrados com o `tipoVenda` podendo ser `UNIDADE` ou `KG`. 
O valor cobrado será o `precoVenda * quantidade`. Para itens em KG, você deve enviar o peso na `quantidade` (Ex: `0.350` para 350g).

`POST /api/vendas`
```json
{
  "clienteId": null,
  "desconto": 0,
  "formaPagamento": "PIX",
  "itens": [
    {
      "produtoId": 1,
      "quantidade": 2
    },
    {
      "produtoId": 2,
      "quantidade": 0.350
    }
  ]
}
```
Isso dará baixa no estoque automaticamente, desde que o produto esteja configurado com `controlaEstoque: true`.

### 4. Consultar o Dashboard
Veja os totais do dia com `GET /api/dashboard/dia`.

### 5. Fechar o Caixa
Finalize o fluxo diário em `POST /api/caixa/fechar`:
```json
{
  "valorFinalInformado": 850.50
}
```

---

## Principais Rotas da API

| Recurso | Rota | Método | Descrição |
| --- | --- | --- | --- |
| **Auth** | `/api/auth/login` | POST | Login do usuário |
| **Produtos** | `/api/produtos` | GET/POST | Listar ou criar produtos |
| **Produtos** | `/api/produtos/:id` | PUT/DELETE | Editar ou inativar produto |
| **Categorias** | `/api/categorias` | GET/POST | Listar ou criar categorias |
| **Caixa** | `/api/caixa/abrir` | POST | Abre um caixa |
| **Caixa** | `/api/caixa/resumo` | GET | Resumo das vendas do caixa aberto |
| **Caixa** | `/api/caixa/fechar` | POST | Fechar caixa ativo |
| **Vendas** | `/api/vendas` | POST | Registra uma nova venda |
| **Vendas** | `/api/vendas/:id/cancelar` | POST | Cancela a venda e estorna o estoque |
| **Vendas** | `/api/vendas/relatorio/dia` | GET | Listagem das vendas de hoje |
| **Dashboard** | `/api/dashboard/dia` | GET | Resumo geral (totais, formas pgto) |
| **Estoque** | `/api/estoque/movimentar`| POST | Ajuste, Entrada ou Saída de estoque |

## Formatos de Resposta

O padrão da API para **sucesso** é:
```json
{
  "ok": true,
  "data": { ... } // objeto, array ou mensagem
}
```

E para **erro**:
```json
{
  "ok": false,
  "message": "Descrição do erro"
}
```
