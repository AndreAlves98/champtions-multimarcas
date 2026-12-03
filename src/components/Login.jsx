import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import Campo from "./Campo";

//usuário e senha fixos.
const USUARIO = "admin";
const SENHA = "123456";

const Login = () => {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (localStorage.getItem("logado") === "true") {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!usuario.trim() || !senha) {
      setError("Informe o usuário e a senha.");
      return;
    }
    if (usuario.trim() === USUARIO && senha === SENHA) {
      localStorage.setItem("logado", "true");
      navigate("/dashboard");
    } else {
      setError("Usuário ou senha inválidos");
    }
  };

  return (
    <main className="login">
      <h1>Champions Multimarcas</h1>
      <h2>Login</h2>
      <form onSubmit={handleSubmit} noValidate aria-label="Login">
        <Campo
          id="login-usuario"
          label="Usuário"
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          required
        />
        <Campo
          id="login-senha"
          label="Senha"
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="current-password"
          required
        />
        {error && (
          <p className="erro" role="alert">
            {error}
          </p>
        )}
        <button type="submit">Entrar</button>
      </form>
    </main>
  );
};

export default Login;
