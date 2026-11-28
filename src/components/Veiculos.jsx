import React, { useState } from "react";
import VeiculoForm from "./VeiculoForm";
import useLocalStorage from "../hooks/useLocalStorage";

const Veiculos = () => {
  const [veiculos, setVeiculos] = useLocalStorage("veiculos", []);
  const [selectedVeiculo, setSelectedVeiculo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleSuccess = (veiculo, operation) => {
    if (operation === "add") {
      setVeiculos((current) => [veiculo, ...current]);
    } else if (operation === "update") {
      setVeiculos((current) =>
        current.map((v) => (v.id === veiculo.id ? veiculo : v))
      );
      setSelectedVeiculo(null);
      setIsEditing(false);
    } else if (operation === "delete") {
      setVeiculos((current) => current.filter((v) => v.id !== veiculo.id));
      setSelectedVeiculo(null);
      setIsEditing(false);
    }
  };

  const handleEdit = (veiculo) => {
    setSelectedVeiculo(veiculo);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedVeiculo(null);
  };

  const formatar = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  return (
    <div className="pagina">
      <h1>Veículos</h1>

      <VeiculoForm
        veiculo={isEditing ? selectedVeiculo : null}
        onSuccess={handleSuccess}
      />

      {isEditing && (
        <button onClick={handleCancelEdit}>Cancelar Edição</button>
      )}

      <h2>Veículos cadastrados</h2>
      {veiculos.length === 0 && <p>Nenhum veículo cadastrado.</p>}
      {veiculos.map((veiculo) => (
        <div key={veiculo.id} className="card">
          <h3>
            {veiculo.marca} {veiculo.modelo}
          </h3>
          <p>Ano: {veiculo.ano}</p>
          <p>Preço: {formatar(veiculo.preco)}</p>
          <p>Valor FIPE: {formatar(veiculo.valorFipe)}</p>
          <button onClick={() => handleEdit(veiculo)}>Editar</button>
        </div>
      ))}
    </div>
  );
};

export default Veiculos;