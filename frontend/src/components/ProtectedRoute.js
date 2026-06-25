// Acesso liberado: rotas não exigem mais autenticação/senha.
const ProtectedRoute = ({ children }) => {
  return children;
};

export default ProtectedRoute;
