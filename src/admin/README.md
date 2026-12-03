# Área administrativa

Separada de `pages/` (área do cliente) e carregada sob demanda (rotas `lazy`).
Funciona no plano Spark. As permissões vivem nas **regras do Firestore** (`isAdmin()` = existe `admins/{uid}`, criado só na consola).
Esta pasta nunca decide permissões sozinha: o `AdminContext` apenas mostra ou esconde o painel.

- `AdminContext.jsx` – verifica se o utilizador é administrador (para mostrar o painel)
- `services/adminService.js` – todas as operações administrativas no Firestore
- `pages/` – dashboard, produtos, categorias, pedidos, avaliações, utilizadores
- `components/` – guarda de acesso, cartões de estatísticas, gráficos simples

Documentação completa: `docs/ADMIN.md`.
