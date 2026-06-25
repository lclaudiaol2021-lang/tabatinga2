import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Login removido: qualquer acesso a /login redireciona direto para o dashboard.
const LoginPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    navigate("/dashboard", { replace: true });
  }, [navigate]);
  return null;
};

export default LoginPage;
