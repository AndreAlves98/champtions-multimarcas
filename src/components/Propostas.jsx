import React, { useState } from "react";
import PropostaForm from "./PropostaForm";
import useLocalStorage from "../hooks/useLocalStorage";

const Propostas = () => {
  const [propostas, setPropostas] = useLocalStorage("propostas", []);
  const [clientes] = useLocalStorage("clientes", []);
  const [veiculos] = useLocalStorage("veiculos", []);
  const [selectedProposta, setSelectedProposta] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleSuccess = (proposta, operation) => {
    if (operation === "add") {
      setPropostas((current) => [proposta, ...current]);
    } else if (operation === "update") {
      setPropostas((current) =>
        current.map((p) => (p.id === proposta.id ? proposta : p))
      );
      setSelectedProposta(null);
      setIsEditing(false);
    } else if (operation === "delete") {
      setPropostas((current) => current.filter((p) => p.id !== proposta.id));
      setSelectedProposta(null);
      setIsEditing(false);
    }
  };

  const handleEdit = (proposta) => {
    setSelectedProposta(proposta);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedProposta(null);
  };

  const formatar = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const semDados = clientes.length === 0 || veiculos.length === 0;

  return (
    <div className="pagina">
      <h1>Propostas</h1>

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
        <button onClick={handleCancelEdit}>Cancelar Edição</button>
      )}

      <h2>Propostas cadastradas</h2>
      {propostas.length === 0 && <p>Nenhuma proposta cadastrada.</p>}
      {propostas.map((proposta) => (
        <div key={proposta.id} className="card">
          <h3>{proposta.clienteNome}</h3>
          <p>Veículo: {proposta.veiculoNome}</p>
          <p>Valor: {formatar(proposta.valor)}</p>
          <p>Situação: {proposta.situacao}</p>
          <button onClick={() => handleEdit(proposta)}>Editar</button>
        </div>
      ))}
    </div>
  );
};

export default Propostas;