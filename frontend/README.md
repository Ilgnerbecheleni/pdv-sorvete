# PDV Frontend

Frontend para sistema PDV (Ponto de Venda) — React + Vite + TypeScript + Tailwind.

## Instalação

```bash
cd frontend
npm install
cp .env.example .env
```

Configure `VITE_API_URL` no `.env` apontando para o backend (default `http://localhost:3000/api`).

## Desenvolvimento

```bash
npm run dev
```

App em `http://localhost:5173`.

## Build de produção

```bash
npm run build
npm run preview
```

## Docker

```bash
docker compose up --build
```

App em `http://localhost:8080` (servido por Nginx).

Para apontar para outra URL de API:

```bash
VITE_API_URL=https://meu-backend.com/api docker compose up --build
```

## Login

- Email: `admin@pdv.com`
- Senha: `123456`

## Fluxo de uso

1. Faça login
2. Abra o caixa em **/caixa** (informe valor inicial)
3. Vá para **/pdv** e adicione produtos ao carrinho
4. Selecione forma de pagamento e finalize a venda
5. Acompanhe os números em **/dashboard**
6. Ao final do expediente, feche o caixa em **/caixa**

## Estrutura

```
src/
├── assets/
├── components/         # componentes reutilizáveis
│   └── ui/             # botão, input, modal, etc.
├── layouts/            # AppLayout (sidebar + topbar)
├── pages/              # uma pasta por feature
├── routes/             # router e rota protegida
├── services/           # axios + chamadas à API
├── stores/             # zustand stores (auth, cart, caixa)
├── hooks/
├── schemas/            # zod schemas
├── types/
├── utils/
├── App.tsx
└── main.tsx
```
