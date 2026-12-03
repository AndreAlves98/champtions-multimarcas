import React, { useState } from "react";
import PropostaForm from "./PropostaForm";
import Filtros from "./Filtros";
import Mensagem from "./Mensagem";
import useLocalStorage from "../hooks/useLocalStorage";
import useMensagem from "../hooks/useMensagem";
import { formatarMoeda, normalizar } from "../utils/formatadores";
import { SITUACOES } from "../utils/validacoes";

const Propostas = () => {
  const [propostas, setPropostas] = useLocalStorage("propostas", []);
  const [clientes] = useLocalStorage("clientes", []);
  const [veiculos] = useLocalStorage("veiculos", []);
  const [selectedProposta, setSelectedProposta] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("");
  const [mensagem, mostrarMensagem, limparMensagem] = useMensagem();

  const handleSuccess = (proposta, operation) => {
    if (operation === "add") {
      setPropostas((current) => [proposta, ...current]);
      mostrarMensagem("sucesso", "Proposta cadastrada com sucesso!");
    } else if (operation === "update") {
      setPropostas((current) =>
        current.map((p) => (p.id === proposta.id ? proposta : p))
      );
      setSelectedProposta(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Proposta atualizada com sucesso!");
    } else if (operation === "delete") {
      setPropostas((current) => current.filter((p) => p.id !== proposta.id));
      setSelectedProposta(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Proposta excluída com sucesso!");
    }
  };

  const handleEdit = (proposta) => {
    setSelectedProposta(proposta);
    setIsEditing(true);
    limparMensagem();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedProposta(null);
  };

  const semDados = clientes.length === 0 || veiculos.length === 0;

  const filtradas = propostas.filter((p) => {
    const texto = normalizar(`${p.clienteNome} ${p.veiculoNome}`);
    return texto.includes(normalizar(busca)) && (!situacao || p.situacao === situacao);
  });

  return (
    <main className="pagina">
      <h1>Propostas</h1>

      <Mensagem mensagem={mensagem} aoFechar={limparMensagem} />

      {semDados ? (
        <p>Cadastre ao menos um cliente e um veículo para criar propostas.</p>
      ) : (
        <PropostaForm
          proposta={isEditing ? selectedProposta : null}
          clientes={clientes}
          veiculos={veiculos}
          onSuccess={handleSuccess}
        />
      )}

      {isEditing && (
        <button type="button" className="secundario" onClick={handleCancelEdit}>
          Cancelar edição
        </button>
      )}

      <h2>Propostas cadastradas</h2>

      {propostas.length > 0 && (
        <Filtros
          busca={busca}
          aoBuscar={setBusca}
          placeholder="Cliente ou veículo"
          rotuloFiltro="Situação"
          filtro={situacao}
          aoFiltrar={setSituacao}
          opcoes={SITUACOES}
          total={filtradas.length}
          totalGeral={propostas.length}
          nomePlural="propostas"
        />
      )}

      {propostas.length === 0 && <p>Nenhuma proposta cadastrada.</p>}
      {propostas.length > 0 && filtradas.length === 0 && (
        <p>Nenhuma proposta encontrada com esses filtros.</p>
      )}

      {filtradas.map((proposta) => (
        <div key={proposta.id} className="card">
          <h3>{proposta.clienteNome}</h3>
          <p>Veículo: {proposta.veiculoNome}</p>
          <p>Valor: {formatarMoeda(proposta.valor)}</p>
          {proposta.valorFipe && (
            <p>
              Valor FIPE: {formatarMoeda(proposta.valorFipe)}
            </p>
          )}
          <p>Situação: {proposta.situacao}</p>
          <button type="button" onClick={() => handleEdit(proposta)}>
            Editar
          </button>
        </div>
      ))}
    </main>
  );
};

export default Propostas;
