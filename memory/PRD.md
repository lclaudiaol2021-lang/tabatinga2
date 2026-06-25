# Tabatinga2Surf - PRD

## Problema original
"abra esse arquivo e altere o usuario e o administrador desse aplicativo deixando o acesso sem senhas"
- Opção escolhida: A (remover totalmente a tela de login).

## Arquitetura
- Backend: FastAPI (/app/backend/server.py) + MongoDB
- Frontend: React + craco (/app/frontend)

## Mudanças aplicadas (Jan/2026)
- `AuthContext.js`: usuário sempre autenticado como `admin` (sem senha, sem localStorage)
- `ProtectedRoute.js`: passa filhos diretamente (sem checagem)
- `LoginPage.js`: redireciona automaticamente para `/dashboard`
- `Navbar.js`: removidos botões "Login" e "Sair"; "Dashboard" sempre visível
- Backend `/api/auth/login` e `/api/auth/setup`: aceitam qualquer body e retornam `success:true` (compatibilidade)
- `UserLogin`: campos `username`/`password` agora opcionais

## Status
- Backend e Frontend rodando via supervisor
- Dashboard acessível em `/dashboard` sem credenciais
- Rotas administrativas (pranchas, produtos, galeria, histórico, configurações, comprovante) abertas

## Backlog
- (P2) Caso queira proteção mínima futuramente, reativar JWT via integration_playbook_expert_v2

## Iteração 2 (Jan/2026) - Recursos novos
### Implementado
- **Logo padrão**: logo do bodyboard configurada em `db.settings.logo_url` (aparece no Navbar)
- **Cadastro de 14 pranchas a R$ 20,00/hora**:
  - 7x Bodyboard Grande Infantil 101x57 Premium
  - 4x Bodyboard Infantil/Adulto 54cm
  - 3x Bodyboard Infantil/Adulto 66cm
  - Imagem padrão = logo bodyboard (substituível)
- **Captura por câmera** em `/gerenciar-pranchas` (botões "Tirar foto" + "Da galeria")
- **Controle de Vôlei/Futebol** (PlayersControl): R$20/h por pessoa, entrada/saída, timer + valor em tempo real, histórico
  - Endpoints: `POST /api/players/start`, `GET /api/players/active`, `GET /api/players/history`, `PUT /api/players/{id}/end`, `DELETE /api/players/{id}`
- **Botão Ducha**: destaque no dashboard, conta até 5min, alerta sonoro (Web Audio API) + visual (animate-pulse + mensagem vermelha) + vibração mobile

### Arquivos chave
- `/app/backend/server.py` (modelos Player/PlayerStart/PlayerEnd + endpoints `/api/players/*`)
- `/app/frontend/src/components/DuchaTimer.js`
- `/app/frontend/src/components/PlayersControl.js`
- `/app/frontend/src/pages/DashboardPage.js` (integração)
- `/app/frontend/src/pages/ManageBoardsPage.js` (input capture)

### Tests
- `/app/backend/tests/test_new_features.py` (criado pelo testing agent — 6/6 passando)

## Iteração 3 (Jan/2026) - PIX Quick Pay
### Implementado
- Componente `PixQuickPay.js` (frontend) que busca `settings.pix_qr_url` e exibe:
  - QR Code PIX cadastrado nas Configurações
  - Valor a pagar em destaque (3xl, verde)
  - Botão "Copiar valor" (copia o número formatado para clipboard)
  - Estado vazio: avisa para cadastrar o QR em Configurações
- Integrado em 2 modais de finalização:
  - `/dashboard` modal "Finalizar Locação" (DashboardPage.js)
  - `PlayersControl` modal "Finalizar sessão" (jogadores volei/futebol)
- O QR no comprovante de prancha (`ReceiptPage.js`) já existia — agora também aparece no modal antes mesmo da finalização

### Como o admin cadastra o QR
Configurações → Upload QR Code PIX → Salvar

## Iteração 4 (Jan/2026) - Resumo do dia (caixa)
### Implementado
- Backend: `GET /api/summary/today` retorna `{date, rentals, volei, futebol, grand_total}` somando `final_amount` de rentals e players concluídos hoje (UTC)
- Frontend: componente `DailySummary.js` no topo do dashboard
  - Card em gradiente verde com data por extenso em pt-BR
  - Total geral em destaque (font 5xl-6xl)
  - 3 sub-cards: Pranchas / Vôlei / Futebol com contagem + valor
  - Botão "Atualizar" manual + auto-refresh a cada 60s

## Iteração 5 (Jan/2026) - Gráfico semanal de faturamento
### Implementado
- Backend: `GET /api/summary/week` retorna array com 7 dias (mais antigo -> hoje) com `{date, label, rentals, volei, futebol, total}`
- Frontend: componente `WeeklyChart.js` usando recharts
  - Barras empilhadas: pranchas (azul), vôlei (laranja), futebol (verde)
  - Eixo X com dia da semana abreviado em pt-BR (Seg/Ter/.../Dom)
  - Tooltip mostrando valores de cada categoria + total do dia
  - "Total na semana" em destaque no canto direito
  - Auto-refresh a cada 120s

## Iteração 6 (Jan/2026) - Faturamento em área dedicada
### Implementado
- Nova rota `/faturamento` (FaturamentoPage.js) com header "Voltar"
- Movidos `DailySummary` + `WeeklyChart` para essa página
- Dashboard ficou limpo (sem faturamento à vista)
- Botão verde "Faturamento" (gradient emerald-green, ícone TrendingUp) no topo do `/dashboard` para acessar

## Iteração 7 (Jan/2026) - QR PIX padrão cadastrado
- `settings.pix_qr_url` definido para o QR enviado pelo usuário (artifacts/u59fhdps_codigo qr limpo.jpg)
- Já aparece automaticamente nos modais de finalização (locação prancha + sessão volei/futebol) via `PixQuickPay`
- Aparece também no comprovante (`/comprovante/:id`) através do código já existente em `ReceiptPage.js`
- Usuário pode trocar a qualquer momento em `/configuracoes`
