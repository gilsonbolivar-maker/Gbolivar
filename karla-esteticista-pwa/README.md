# Karla Neves Estética — PWA

Aplicativo web (PWA) para gestão de uma esteticista: clientes, agenda,
catálogo de serviços, financeiro e fotos de antes/depois. Funciona offline
e pode ser "instalado" na tela inicial do celular direto pelo navegador —
não precisa de loja de aplicativos nem de build nativo.

> O nome "Karla Neves" é provisório — pode ser trocado depois em
> **Configurações** dentro do próprio app, sem precisar mexer no código.

## Funcionalidades

- **Clientes**: cadastro com foto, telefone, alergias/contraindicações e observações.
- **Agenda**: marcar atendimentos, concluir (com registro opcional de pagamento) ou cancelar.
- **Serviços**: catálogo de procedimentos com preço e duração.
- **Financeiro**: registro de pagamentos e resumo de faturamento do mês/total.
- **Fotos antes/depois**: por cliente, tiradas direto pela câmera do celular.

Todos os dados ficam salvos localmente no aparelho (IndexedDB do navegador) —
não existe servidor/backend nesta versão.

## Rodar localmente

```bash
npm install
npm run dev
```

## Gerar a versão de produção (pasta `dist/`)

```bash
npm run build
```

O conteúdo de `dist/` é um site estático comum: pode ser hospedado em
qualquer serviço de hospedagem estática (Netlify, Vercel, GitHub Pages, etc).

## Instalar no celular

1. Abra a URL onde o app está hospedado no navegador do celular (Chrome/Safari).
2. Toque no menu do navegador → **"Adicionar à tela inicial"** (Android) ou
   **"Adicionar à Tela de Início"** (iPhone, no botão de compartilhar).
3. Pronto — o ícone aparece na tela inicial como um app normal, e funciona
   offline depois da primeira visita.
