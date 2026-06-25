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
