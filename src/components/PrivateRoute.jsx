import React from "react";
import { Navigate, Outlet, Link, useNavigate } from "react-router-dom";

// Protege as telas: se não estiver logado volta para o login.
// Também mostra o menu de navegação nas telas internas.
const PrivateRoute = () => {
  const navigate = useNavigate();

  if (localStorage.getItem("logado") !== "true") {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem("logado");
    navigate("/");
  };

  return (
    <>
      <nav>
        <h1>Champions Multimarcas</h1>
        <div>
          <Link to="/clientes">Clientes</Link>
        </div>
        <div>
          <Link to="/veiculos">Veículos</Link>
        </div>
        <div>
          <Link to="/propostas">Propostas</Link>
        </div>
        <div>
          <button onClick={handleLogout}>Sair</button>
        </div>
      </nav>
      <Outlet />
    </>
  );
};

export default PrivateRoute;