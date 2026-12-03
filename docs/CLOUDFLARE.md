# Publicar a versão web no Cloudflare Pages (ligado ao GitHub)

A versão web é independente das apps Android/iOS (estas levam a interface dentro delas). O Cloudflare só serve a versão web.

## 1. Criar o projeto
1. <https://dash.cloudflare.com> → **Workers & Pages** → **Create application** → separador **Pages** → **Import an existing Git repository**.
2. Liga a tua conta GitHub (autoriza o repositório) e escolhe o repositório do **Seu Carrinho** → **Begin setup**.
   (A raiz do repositório tem de ser a pasta com o `package.json`.)
3. Configura:
   | Campo | Valor |
   |---|---|
   | Project name | `seu-carrinho` (dá o endereço `seu-carrinho.pages.dev`) |
   | Production branch | `main` |
   | Framework preset | `React (Vite)` ou `None` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | (vazio) |
4. Em **Environment variables** (adiciona em *Production*; se quiseres *Preview* também):
   | Variável | Valor |
   |---|---|
   | `NODE_VERSION` | `22` |
   | `VITE_FIREBASE_API_KEY` | do teu projeto Firebase |
   | `VITE_FIREBASE_AUTH_DOMAIN` | idem |
   | `VITE_FIREBASE_PROJECT_ID` | idem |
   | `VITE_FIREBASE_STORAGE_BUCKET` | idem |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | idem |
   | `VITE_FIREBASE_APP_ID` | idem |
   | `VITE_ENABLE_STORAGE` | `false` |
   | `VITE_ENABLE_FUNCTIONS` | `false` |
5. **Save and Deploy**. Em ±2 minutos tens `https://seu-carrinho.pages.dev`.

> As variáveis `VITE_*` entram na app **no momento do build**. Se as mudares, tens de fazer **novo deploy**
> (Deployments → ⋯ → *Retry deployment*, ou um novo *push*).

## 2. Autorizar o domínio no Firebase
Firebase → **Authentication → Settings → Authorized domains → Add domain** → `seu-carrinho.pages.dev` (e o teu domínio, se tiveres).

## 3. Testar (checklist)
Abre o endereço no telemóvel (e depois no computador):
1. Aparece o **splash** e a **introdução** (só na primeira vez; para repetir, limpa os dados do site).
2. **Criar conta** → concluir perfil → entras na loja. Se aparecer “O Firebase ainda não está configurado”, faltam as variáveis `VITE_FIREBASE_*` (ou falta o novo deploy).
3. A **loja** mostra 18 produtos. Se aparecer “Não foi possível carregar a loja”: publica o `firestore.rules` e grava o catálogo (`docs/DADOS_DEMO.md`).
4. Adiciona ao carrinho → **checkout demonstrativo** → pedido criado → aparece em **Perfil → Histórico de pedidos**.
5. Com a tua conta de administrador (`docs/ADMIN.md`): **Perfil → Painel administrativo**.
6. Instala como app: no Chrome/Safari → *Adicionar ao ecrã principal*.
7. Se algo falhar: abre o site, F12 → *Console* (ou, no telemóvel, liga-o ao computador) e envia-me a mensagem de erro.

## 4. Dia a dia
- Cada **push para `main`** publica automaticamente. Outros ramos e *pull requests* geram **previews** (`<id>.seu-carrinho.pages.dev`).
- **Deployments** mostra o histórico, o log de cada build e permite **voltar a uma versão anterior** (*Rollback*).
- O ficheiro `public/_headers` já define cabeçalhos de segurança e de cache (o `index.html` não fica em cache).
- Domínio próprio: projeto → **Custom domains → Set up a domain**.

## 5. Problemas comuns
| Sintoma | Causa provável |
|---|---|
| Build falha com erro de Node/Vite | Falta `NODE_VERSION=22` |
| Build falha “Cannot find module” | Dependências: confirma que o `package.json` está na raiz do repositório |
| A página abre mas o login está indisponível | Variáveis `VITE_FIREBASE_*` em falta ou sem novo deploy |
| “Domain not authorized” ao criar conta/recuperar palavra-passe | Passo 2 por fazer |
| Alterei o código e não vejo mudanças | Espera o deploy terminar (Deployments) e atualiza a página (ou limpa a cache) |
