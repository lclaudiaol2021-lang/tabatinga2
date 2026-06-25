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
