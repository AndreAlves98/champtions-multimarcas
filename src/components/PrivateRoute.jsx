import React from "react";
import { Navigate, Outlet, NavLink, useNavigate } from "react-router-dom";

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
      <header>
        <nav className="menu" aria-label="Menu principal">
          <span className="marca">Champions Multimarcas</span>
          <ul className="menu-links">
            <li>
              <NavLink to="/dashboard">Dashboard</NavLink>
            </li>
            <li>
              <NavLink to="/clientes">Clientes</NavLink>
            </li>
            <li>
              <NavLink to="/veiculos">Veículos</NavLink>
            </li>
            <li>
              <NavLink to="/propostas">Propostas</NavLink>
            </li>
          </ul>
          <button type="button" className="sair" onClick={handleLogout}>
            Sair
          </button>
        </nav>
      </header>
      <Outlet />
    </>
  );
};

export default PrivateRoute;
