# Seu Carrinho

Aplicativo mobile de compras (React + Vite + Capacitor + Firebase), criado pela **Bug Shop** como demonstração comercial.
Moeda: Kz · Idioma: Português · Identidade: verde-lima, branco suave, carvão.

> **Estado: etapa 5 de 6 (painel administrativo).** Gestão de produtos, categorias, pedidos, avaliações e utilizadores.
> Falta só a etapa 6: revisão final, regras e documentação.
> Ver `docs/ARQUITETURA.md` para decisões e limitações.

## Requisitos

- Node.js **22+** e npm (exigido pelo Capacitor 8)
- Android Studio (para Android) · Mac com Xcode (para iOS)

## Comandos

```bash
npm install                 # instalar dependências
npm run dev                 # executar localmente (http://localhost:5173)
npm run build               # gerar build web em /dist
npm run preview             # servir o build

# Capacitor
npm run cap:add:android     # criar a pasta android/ (só uma vez)
npm run cap:add:ios         # criar a pasta ios/ (só uma vez, em Mac)
npm run assets              # gerar ícones e splash nativos a partir de /assets
npm run cap:sync            # build web + sincronizar com as plataformas
npm run cap:open:android    # abrir no Android Studio
npm run cap:open:ios        # abrir no Xcode
npm run android:run         # build + executar num dispositivo/emulador Android
```

Ordem recomendada na primeira vez: `npm install` → `npm run cap:add:android` → `npm run assets` → `npm run cap:sync` → `npm run cap:open:android`.
Para gerar APK/AAB: Android Studio → *Build > Generate Signed Bundle / APK* (requer a tua keystore; não incluída).

## Compilar sem PC (GitHub Actions)

Os workflows em `.github/workflows` compilam o Android (APK/AAB) e o iOS automaticamente a partir do GitHub,
e o Cloudflare Pages publica a versão web. Guia completo, variáveis, assinatura e downloads:
**`docs/DISTRIBUICAO.md`**.

## Configuração

Firebase: ver **`docs/FIREBASE.md`** (ativar o login, publicar `firestore.rules`, variáveis).
Catálogo de demonstração e como gravá-lo no Firestore: **`docs/DADOS_DEMO.md`**.
Administradores e permissões: **`docs/ADMIN.md`**. Versão web no Cloudflare: **`docs/CLOUDFLARE.md`**.

Copia `.env.example` para `.env.local`. As variáveis `VITE_FIREBASE_*` são a configuração **pública** do Firebase.
Nunca coloques service accounts nem chaves privadas no repositório (o `.gitignore` já bloqueia os padrões comuns).

Identificador da app: `com.bugshop.seucarrinho` (em `capacitor.config.json`; altera antes de `cap add` se quiseres outro).

## Estrutura

```
src/
  admin/        painel administrativo (carregado sob demanda), separado da área do cliente
  components/   componentes reutilizáveis (um por pasta: .jsx + .module.css)
  config/       identidade da app e interruptores de funcionalidades (Spark/Blaze)
  contexts/     tema, toasts, autenticação, catálogo, carrinho, favoritos e filtros do Explorar
  data/         catálogo de demonstração (partilhado com o script de seed)
  firebase/     configuração e inicialização preguiçosa do Firebase
  hooks/        hooks (teclado)
  navigation/   navegação própria por separadores e pilhas, transições, Screen
  pages/        ecrãs da área do cliente (home/, explore/, auth/, onboarding/, checkout/, product/)
  services/     Capacitor (barras do sistema, splash, voltar), tátil, proteções mobile
  styles/       tokens de design, base, animações
  utils/        formatação (Kz) e utilitários
assets/         ícone e splash de origem (para @capacitor/assets)
```
