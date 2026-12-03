# Painel administrativo

A área administrativa vive em `src/admin/` e só aparece no Perfil (**Painel administrativo**) a quem é administrador.
Funciona no plano **Spark** (gratuito): não usa Cloud Functions, Storage nem nada que exija o Blaze.

## Como se é administrador (e como NÃO se é)
- Administrador = existe o documento **`admins/{uid}`** no Firestore (o ID é o UID do utilizador).
- As regras do Firestore **proíbem qualquer escrita em `admins`** (`allow write: if false`). Por isso ninguém (nem um administrador,
  nem o próprio utilizador) consegue dar-se ou dar privilégios pela app: só pela **consola do Firebase**.
- O painel esconde-se a quem não é admin, mas isso é só estética: **quem manda são as regras** (`isAdmin()`), que recusam qualquer
  operação administrativa a quem não tem o documento.

### Criar o primeiro administrador (pelo telemóvel)
1. Cria a conta na app e completa o perfil.
2. Firebase → **Authentication → Users** → copia o **User UID** dessa conta.
3. Firebase → **Firestore Database → Start collection** → ID da coleção: `admins` → ID do documento: **o UID copiado** →
   adiciona um campo qualquer (ex.: `note` = "Administrador principal") → **Save**.
4. Na app, fecha e abre outra vez: aparece **Perfil → Painel administrativo**.

Para **retirar** a permissão: apaga esse documento na consola. Para conceder a mais pessoas: repete com o UID de cada uma.
No painel (Utilizadores → Administradores) vês quem são, mas só leitura.

## O que o painel faz
| Área | Funcionalidades |
|---|---|
| Dashboard | Totais (produtos, utilizadores, pedidos, avaliações), pedidos dos últimos 7 dias, mais vistos, populares, atividade recente |
| Produtos | Criar, editar, eliminar, publicar/despublicar (rascunho), destacar na Home, preço e promoção, stock, variantes, imagens por URL **https://** |
| Categorias | Criar, editar (nome, cor, imagem), eliminar (só se vazia), reordenar. Renomear atualiza os produtos |
| Pedidos | Lista com filtro por estado, detalhe e mudança de estado (o cliente vê no histórico e nas notificações) |
| Avaliações | Ocultar/mostrar e remover; a média do produto é recalculada |
| Utilizadores | Lista (nome e email mascarado), perfil, histórico de pedidos, atividade, estado da conta (suspender/ativar), permissões (só leitura) |

### Imagens (sem Storage)
No plano Spark não há Firebase Storage. As imagens de produtos e categorias são **URLs `https://`** (de qualquer alojamento de imagens,
por exemplo o teu site). O formulário recusa `http://`, e as regras também só aceitam `https://` (ou as imagens de demonstração incluídas na app).
Com o Blaze poderás passar a carregar ficheiros para o Storage sem mudar o resto.

## Privacidade dos utilizadores
- `users/{uid}` (telefone, morada, foto, perfil completo) **só o próprio utilizador lê**. Nem os administradores.
- A gestão usa `userDirectory/{uid}`, uma cópia mínima: **nome, email e data de registo**. Nas listas o email aparece mascarado.
- Os administradores vêem a **morada e o telefone de um pedido** (precisam deles para o tratar); o painel avisa para não os partilhar.
- **Suspender** uma conta (`userStatus/{uid}`): o utilizador deixa de poder criar pedidos e avaliações; continua a ver a loja.
  Só administradores escrevem aqui. Por precaução, não se pode suspender a própria conta nem a de outro administrador.

## Como o Firestore protege cada coisa (resumo das regras)
- `products`: leitura pública só dos publicados; criar/editar/eliminar só admin, com validação (nome, preço > 0, promoção < preço, stock inteiro,
  até 6 imagens https).
- `categories`: leitura pública; escrita só admin.
- `orders`: o cliente cria (estado `recebido`) e lê os seus; o admin lê todos e **só pode alterar `status`** (e `updatedAt`).
- `reviews`: o dono cria (uma por produto), edita e remove a sua; o admin só altera o `status` (visible/hidden) ou remove.
- `productViews`: utilizadores com sessão só podem somar +1; só admin lê.
- `userDirectory`, `userStatus`, `admins`: ver acima.

## Verificar as regras antes de usar (Rules Playground)
Não consegui executar o emulador do Firebase neste ambiente, por isso **testa as regras tu**: Firebase → Firestore → **Rules → Rules Playground**
(simula pedidos sem afetar os dados). Cenários que devem ser **recusados**:
1. Autenticado como cliente (não admin): `create` em `admins/qualquer` → **negado**. `update` em `products/p01` → **negado**. `get` em `users/outro-uid` → **negado**.
2. Autenticado como cliente: `update` em `orders/{id}` próprio → **negado**. `create` em `userStatus/{uid}` → **negado**.
3. Autenticado como admin (UID com documento em `admins`): `create` em `admins/x` → **negado** (ninguém escreve aí).
4. Admin: `get` em `users/{uid-de-cliente}` → **negado**; `get` em `userDirectory/{uid-de-cliente}` → **permitido**.
Cenários **permitidos**: admin `update` em `orders/{id}` só com `status` e `updatedAt`; admin `create` em `products/novo` com `images: ["https://…"]`.

## Limitações
- Gerir administradores pela app (conceder/retirar) exige Cloud Functions (Blaze). Fica de propósito na consola.
- Os pedidos são demonstrativos: o estado é informativo. Estados e totais não têm validação de pagamentos (não há pagamentos).
- Contagem de visualizações: só conta utilizadores com sessão iniciada, 1 por produto e por sessão.
- Os totais do dashboard usam consultas de contagem (baratas). Atividade e gráficos usam os 100 pedidos mais recentes.
- Painel desenhado para telemóvel; no browser aparece na mesma "janela" de 420 px.
