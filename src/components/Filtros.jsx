import React from "react";
import Campo from "./Campo";

// Barra de pesquisa + filtro opcional (select) usada nas três listagens
const Filtros = ({
  busca,
  aoBuscar,
  placeholder,
  rotuloFiltro,
  filtro,
  aoFiltrar,
  opcoes,
  total,
  totalGeral,
  nomePlural,
}) => (
  <div className="filtros" role="search">
    <Campo
      id="busca"
      label="Pesquisar"
      type="search"
      value={busca}
      onChange={(e) => aoBuscar(e.target.value)}
      placeholder={placeholder}
    />
    {opcoes && (
      <Campo
        id="filtro"
        label={rotuloFiltro}
        tipo="select"
        value={filtro}
        onChange={(e) => aoFiltrar(e.target.value)}
      >
        <option value="">Todos</option>
        {opcoes.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </Campo>
    )}
    <p className="dica contagem" aria-live="polite">
      Mostrando {total} de {totalGeral} {nomePlural}
    </p>
  </div>
);

export default Filtros;
