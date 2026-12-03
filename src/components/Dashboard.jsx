import React from "react";
import { Link } from "react-router-dom";
import useLocalStorage from "../hooks/useLocalStorage";
import { formatarMoeda } from "../utils/formatadores";
import { SITUACOES } from "../utils/validacoes";

const soma = (lista, campo) =>
  lista.reduce((total, item) => total + (Number(item[campo]) || 0), 0);

const Dashboard = () => {
  const [clientes] = useLocalStorage("clientes", []);
  const [veiculos] = useLocalStorage("veiculos", []);
  const [propostas] = useLocalStorage("propostas", []);

  const valorEstoque = soma(veiculos, "preco");

  const porSituacao = SITUACOES.map((situacao) => {
    const itens = propostas.filter((p) => p.situacao === situacao);
    return { situacao, quantidade: itens.length, valor: soma(itens, "valor") };
  });

  // Os cadastros novos entram no começo da lista
  const ultimas = propostas.slice(0, 5);

  return (
    <main className="pagina">
      <h1>Dashboard</h1>

      <section aria-label="Resumo geral">
        <div className="resumo-cards">
          <Link to="/clientes" className="resumo-card">
            <span className="numero">{clientes.length}</span>
            <span>Clientes</span>
          </Link>
          <Link to="/veiculos" className="resumo-card">
            <span className="numero">{veiculos.length}</span>
            <span>Veículos</span>
          </Link>
          <Link to="/propostas" className="resumo-card">
            <span className="numero">{propostas.length}</span>
            <span>Propostas</span>
          </Link>
          <div className="resumo-card">
            <span className="numero">{formatarMoeda(valorEstoque)}</span>
            <span>Valor do estoque</span>
          </div>
        </div>
      </section>

      <section>
        <h2>Propostas por situação</h2>
        {propostas.length === 0 ? (
          <p>Nenhuma proposta cadastrada ainda.</p>
        ) : (
          <ul className="situacoes">
            {porSituacao.map((s) => (
              <li key={s.situacao}>
                <div className="situacao-topo">
                  <strong>{s.situacao}</strong>
                  <span>
                    {s.quantidade} {s.quantidade === 1 ? "proposta" : "propostas"} •{" "}
                    {formatarMoeda(s.valor)}
                  </span>
                </div>
                <div className="barra" aria-hidden="true">
                  <div style={{ width: `${(s.quantidade / propostas.length) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Últimas propostas</h2>
        {ultimas.length === 0 && <p>Nenhuma proposta cadastrada ainda.</p>}
        {ultimas.map((p) => (
          <div key={p.id} className="card">
            <h3>{p.clienteNome}</h3>
            <p>Veículo: {p.veiculoNome}</p>
            <p>
              Valor: {formatarMoeda(p.valor)} • {p.situacao}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
};

export default Dashboard;
