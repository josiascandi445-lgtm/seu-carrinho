# Arquitetura — etapas 1 a 5

## Roteiro
1. **Base** (esta etapa): estrutura, tema, componentes, navegação, comportamento mobile, Capacitor.
2. Splash, onboarding, autenticação (Firebase Auth), conclusão de perfil.
3. Seed do Firestore, Home, Explorar, Detalhes, Favoritos.
4. Carrinho persistente, checkout demonstrativo, pedidos, notificações, avaliações.
5. Painel administrativo.
6. Regras de segurança, Functions (preparadas), documentação final, guia Android/iOS.

## Arranque e autenticação (etapa 2)
`App.jsx` decide a fase a mostrar: splash animado (mín. 1,6 s) → introdução (só na 1.ª vez; repetível em Perfil → *Ver introdução*)
→ autenticação → conclusão de perfil → aplicação. A sessão é restaurada pelo Firebase (IndexedDB), por isso a app abre logo na conta.
- **Autenticação:** Firebase Auth (email/palavra-passe), mensagens de erro em português, validação de email e palavra-passe
  (mín. 8, letras e números), mostrar/ocultar palavra-passe, loading e recuperação por email (não revela se o email existe).
- **Perfil:** documento `users/{uid}` no Firestore (nome obrigatório; foto e telefone opcionais). A foto é recortada e reduzida
  no dispositivo e guardada no documento, para funcionar no plano Spark (sem Storage).
- **Visitante:** "Explorar sem conta" permite ver a app sem iniciar sessão (estado guardado no dispositivo). Funcionalidades que
  precisem de conta (pedidos, avaliações) pedirão login nas etapas seguintes.
- **Segurança:** as regras do Firestore (`firestore.rules`) impedem alterar `role`, `uid` e `email` e fecham todas as outras coleções.
  O papel de administrador nunca é decidido no frontend.

## Loja (etapa 3)
- **Catálogo:** `CatalogContext` carrega uma vez as coleções `categories` e `products` (só `published == true`) e `settings/home`
  (3 leituras por sessão; a cache local do Firestore reduz ainda mais). Pesquisa (sem acentos), filtros, ordenação e as secções da Home
  (promoções, populares, novidades, recomendados) são calculados no dispositivo. Sem Firebase configurado usa o catálogo de demonstração.
  Para catálogos grandes será preciso paginar; está fora do âmbito desta demonstração.
- **Home:** saudação, banners (deslize), categorias, secções e esqueletos de carregamento. **Explorar:** pesquisa, chips de categoria,
  cartões coloridos, folha de filtros (ordem, preço em Kz, só promoções). A Home abre o Explorar já filtrado (`ExploreContext`).
- **Produto:** galeria, preço e promoção, avaliações, loja, disponibilidade, tamanho e cor (a cor muda a imagem), quantidade e favorito.
  "Adicionar ao carrinho" exige tamanho quando o produto o tem.
- **Carrinho:** guardado no dispositivo (Preferences), só com `productId/tamanho/cor/quantidade`; preços e stock vêm sempre do catálogo.
  Subtotal, descontos demonstrativos e total. **Favoritos:** locais por utilizador e sincronizados em `favorites/{uid}` com sessão iniciada
  (os do visitante juntam-se aos da conta ao entrar).
- **Regras:** catálogo e avaliações de leitura pública; escrita fechada (seed/admin fora da app); favoritos só do próprio utilizador.

## Compra (etapa 4)
- **Checkout DEMONSTRATIVO** (4 passos): resumo → morada → entrega fictícia → resumo final com o aviso obrigatório e confirmação
  ("Compreendo que é uma simulação"). Nunca pede cartão, CVV, PIN nem dados bancários. Cria `orders/{id}` com estado `recebido`,
  `demo: true`, número `SC-AAMMDD-XXXX` e mostra a animação de sucesso. Visitantes são convidados a entrar (o carrinho fica guardado).
  Sem Firebase configurado, o pedido fica guardado só no dispositivo.
- **Pedidos:** lista e detalhe (estado demonstrativo, produtos, morada, totais). As regras só deixam o dono criar/ler; ninguém os altera
  pela app (o admin muda o estado na etapa 5). Os totais vêm do cliente, aceitável numa demonstração; com pagamentos reais
  teriam de ser calculados no servidor (Cloud Functions, Blaze).
- **Notificações:** promoções/novidades/avisos (`notifications`, leitura pública) + atualizações dos pedidos do utilizador,
  com estado de leitura (local e em `notificationReads/{uid}`). O sino da Home mostra o número de por ler.
- **Avaliações:** `reviews/{uid}_{productId}`: o id determinístico e as regras garantem **uma avaliação por utilizador e produto**
  (pode editar ou remover a sua). Estrelas 1–5, comentário, foto opcional (reduzida e guardada no documento), data. Média e quantidade
  são calculadas a partir das avaliações visíveis. Moderação (`status: hidden`) e remoção por admin: etapa 5.
- **Moradas:** uma morada demonstrativa guardada no perfil (`users/{uid}.address`) pré-preenche o checkout.

## Painel administrativo (etapa 5)
Detalhes em `docs/ADMIN.md`. Resumo: administrador = documento `admins/{uid}` criado só na consola (as regras proíbem escrever nessa coleção);
todas as operações administrativas são validadas pelas regras (`isAdmin()`), nunca pelo frontend. Gestão de utilizadores usa um diretório
mínimo (`userDirectory`: nome, email, data) e estado da conta (`userStatus`); `users/{uid}` (telefone, morada, foto) continua privado.
Produtos e categorias usam imagens por URL https (sem Storage). Compatível com o plano Spark.

## Navegação
Sem react-router nem histórico do navegador. Cinco separadores, cada um com a sua pilha de ecrãs
(`navigation/NavigationContext.jsx`). Transições estilo iOS (push/pop com paralaxe), toques repetidos
ignorados durante a transição, gesto de voltar pela margem esquerda e botão voltar do Android
(`services/backButton.js`: modais têm prioridade; no Início o botão sai da app). Tocar no separador ativo
volta à raiz ou ao topo. Rotas com `tabBar: false` escondem a navegação inferior.

## Comportamento mobile
- Viewport sem zoom, `touch-action: pan-x pan-y`, bloqueio de gestos de pinça.
- Sem seleção de texto nem menu de contexto (exceto campos editáveis ou `[data-selectable]`).
- Imagens não arrastáveis; `overscroll-behavior: none`; scroll só nos contentores de ecrã.
- Áreas seguras: `--safe-area-inset-*` do Capacitor (Android) com fallback para `env()`.
- Teclado: `Keyboard.resize = body`, campo focado centrado, navegação inferior escondida com teclado aberto.
- Feedback: escala ao premir, tátil (Capacitor Haptics; Vibration API na web), `prefers-reduced-motion` respeitado.
- Nota de acessibilidade: bloquear o zoom foi pedido para aparência de app; avalia reativá-lo antes de publicar.

## Spark (gratuito) e preparação para o Blaze
Só Authentication e Firestore são necessários no Spark. Storage e Cloud Functions ficam atrás de
`VITE_ENABLE_STORAGE` / `VITE_ENABLE_FUNCTIONS` (`config/features.js`), desligados por defeito. Nas etapas seguintes:
- Imagens de produto por URL no Spark; upload (Storage) só com Blaze.
- Permissões de admin: regras do Firestore a verificar um documento/claim definido fora do cliente.
  Gerir administradores a partir da app exige Functions (Blaze); no Spark o primeiro admin é definido
  manualmente na consola/script local, nunca por variável no frontend.
- O código de acesso ao Firebase fica isolado em `src/firebase`, para migrar sem refatorar a UI.

## Distribuição
Ver `docs/DISTRIBUICAO.md`: GitHub Actions (Android/iOS), Cloudflare Pages (web) e Firebase (backend).
A interface é sempre empacotada dentro da app (sem `server.url`).

## Limitações conhecidas desta etapa
- As regras do Firestore (incluindo as do painel) NÃO foram executadas contra o emulador do Firebase; há uma lista de verificação no Rules Playground em `docs/ADMIN.md`.
- O painel foi testado no browser contra um Firebase simulado, não contra o teu projeto real.
- Os workflows GitHub Actions foram validados apenas em sintaxe (YAML e shell) e os scripts de versão/guarda foram testados
  isoladamente; ainda não correram num runner real. O workflow iOS (sobretudo a assinatura) é o menos testado.
- `npm install`, Vite e Capacitor não puderam ser executados no ambiente de desenvolvimento (sem rede).
  O código foi verificado com um bundle de teste e um browser (Chromium, 390×844), com os plugins
  Capacitor e os ícones simulados. Falta testar `npm run build`, o Capacitor e a app num telemóvel real.
- Pastas `android/` e `ios/` ainda não existem (criam-se com `cap add`).
- Cor dos ícones da barra de estado (`SystemBars.setStyle`) e comportamento do teclado precisam de confirmação em dispositivo.
- A média de avaliações nos cartões vem do próprio produto: é recalculada pelo administrador (ao moderar ou no editor do produto) e, em cada sessão, quando se abre o produto.
- Os produtos de demonstração usam ilustrações; o contador de visualizações para o painel admin chega com a etapa 5.
- Autenticação, perfil, loja, checkout, pedidos, notificações e avaliações foram testados no browser contra um Firebase **simulado**; falta testar com o projeto Firebase real e num telemóvel.
- O workflow de seed (`seed-firestore.yml`) foi validado só em sintaxe e em modo `--dry-run`; ainda não correu contra o Firebase real.
- Sem verificação de email nem início de sessão com Google/Apple (não pedidos).
- iOS só compila num Mac com Xcode; nada foi testado em iOS.
