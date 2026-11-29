# Dados de demonstração (catálogo)

A loja de demonstração tem **6 categorias, 18 produtos em Kz** (8 em promoção, 1 esgotado), **79 avaliações fictícias**
(marcadas como "Avaliação de demonstração") 5 notificações gerais e 3 banners para a Home. As imagens são ilustrações incluídas na app
(`public/demo`), por isso nunca ficam quebradas e funcionam offline.

- Sem Firebase configurado, a app usa estes dados localmente (modo demonstração).
- Com Firebase, a app lê o catálogo do **Firestore** (3 leituras por sessão; o resto é filtrado no dispositivo).
  É preciso gravar os dados uma vez, como se explica a seguir.

## Gravar o catálogo no Firestore (pelo telemóvel)
O Firestore não deixa a app escrever produtos (as regras são fechadas de propósito). A gravação inicial faz-se com um
workflow do GitHub que usa uma **conta de serviço** (credencial privada):

1. Firebase → ⚙ **Project settings → Service accounts → Generate new private key**. Descarrega o ficheiro `.json`.
2. GitHub → repositório → **Settings → Secrets and variables → Actions → New repository secret**:
   nome `FIREBASE_SERVICE_ACCOUNT`, valor = **todo o conteúdo** do `.json`.
3. **Actions → "Firebase — dados de demonstração" → Run workflow → `seed`.**
4. Quando terminar, **apaga o segredo** e revoga a chave (Google Cloud Console → IAM → Service accounts → Keys → Delete).
   Esta chave tem poderes de administrador: não a guardes nem a partilhes.
5. **Volta a correr o `seed` depois de atualizares para esta versão** (acrescenta as notificações e o campo `status` das avaliações), e publica as regras atualizadas (`firestore.rules`) no Firebase (Firestore → Rules → Publish), senão a app não consegue ler o catálogo.

Correr o `seed` outra vez **não duplica** nada: os documentos têm ids fixos (`p01`, `r-p01-1`, `settings/home`, …) e são apenas atualizados.

## Passar para dados reais
- **Remover a demonstração:** corre o workflow com `remove-demo`. Apaga apenas documentos com `demo: true` (categorias, produtos, avaliações, notificações e `settings/home`). Os pedidos e as avaliações criados por utilizadores reais não são apagados.
- **Produtos reais:** até haver o painel administrativo (etapa 5), podes criá-los na consola do Firestore, seguindo o modelo abaixo.
  Em `images` usa URLs `https://…` (no plano Spark não há Storage).

## Modelo de dados
`categories/{id}`: `name`, `color` (cor do cartão), `image` (URL ou caminho), `order`.

`products/{id}`:
| Campo | Tipo | Notas |
|---|---|---|
| `name`, `description` | string | |
| `categoryId`, `categoryName` | string | |
| `price`, `salePrice` | número / null | em Kz; `salePrice` menor que `price` ativa a promoção |
| `stock` | número | 0 = esgotado |
| `images` | lista de strings | URLs ou caminhos em `public/` |
| `variants` | `{ sizes: [..], colors: [{name, hex}] }` | listas vazias se não houver |
| `rating`, `reviewCount` | número | média e quantidade |
| `popularity` | número | usado em "Populares" |
| `featured` | boolean | usado em "Recomendados" |
| `published` | boolean | **só os publicados são visíveis** |
| `store` | `{ id, name, verified, location }` | |
| `createdAt` | timestamp | usado em "Novidades" |

`reviews/{userId}_{productId}`: `productId`, `userId`, `userName`, `rating` (1–5), `comment`, `photoDataUrl` (opcional), `status` (`visible`/`hidden`), `demo`, `createdAt`, `updatedAt`. As avaliações de demonstração usam ids `r-p01-1`, … e `demo: true`.

`notifications/{id}`: `type` (`promo`/`news`/`update`), `title`, `body`, `createdAt`, `demo`.

`orders/{id}` (escrito pela app): `userId`, `number`, `items`, `subtotal`, `discount`, `delivery`, `total`, `address`, `status` (`recebido`…), `demo: true`, `createdAt`.
`notificationReads/{uid}`: `readIds`.
`settings/home`: `banners: [{ id, variant, badge, title, cta, image, action }]`.
`favorites/{uid}`: `productIds: [..]` (escrito pela app).

## Imagens de demonstração
Geradas por `scripts/assets/generate-demo-images.mjs` (ilustrações em WebP). Para trocar por fotografias reais, usa URLs em `images`.
