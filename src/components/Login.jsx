import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";

//usuário e senha fixos.
const USUARIO = "admin";
const SENHA = "123456";

const Login = () => {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (localStorage.getItem("logado") === "true") {
    return <Navigate to="/clientes" replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    if (usuario === USUARIO && senha === SENHA) {
      localStorage.setItem("logado", "true");
      navigate("/clientes");
    } else {
      setError("Usuário ou senha inválidos");
    }
  };

  return (
    <div className="login">
      <h1>Champions Multimarcas</h1>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="Usuário"
            required
          />
        </div>
        <div>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            required
          />
        </div>
        {error && <p className="erro">{error}</p>}
        <button type="submit">Entrar</button>
      </form>
    
    </div>
  );
};

export default Login;