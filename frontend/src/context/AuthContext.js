import { createContext, useContext } from "react";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

// Acesso liberado: usuário/administrador sempre autenticado, sem senha.
export const AuthProvider = ({ children }) => {
  const user = { username: "admin" };
  const login = () => {};
  const logout = () => {};
  const loading = false;

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
