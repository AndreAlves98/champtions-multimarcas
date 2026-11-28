import React, { useState } from "react";
import ClienteForm from "./ClienteForm";
import useLocalStorage from "../hooks/useLocalStorage";

const Clientes = () => {
  const [clientes, setClientes] = useLocalStorage("clientes", []);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleSuccess = (cliente, operation) => {
    if (operation === "add") {
      setClientes((current) => [cliente, ...current]);
    } else if (operation === "update") {
      setClientes((current) =>
        current.map((c) => (c.id === cliente.id ? cliente : c))
      );
      setSelectedCliente(null);
      setIsEditing(false);
    } else if (operation === "delete") {
      setClientes((current) => current.filter((c) => c.id !== cliente.id));
      setSelectedCliente(null);
      setIsEditing(false);
    }
  };

  const handleEdit = (cliente) => {
    setSelectedCliente(cliente);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedCliente(null);
  };

  return (
    <div className="pagina">
      <h1>Clientes</h1>

      <ClienteForm
        cliente={isEditing ? selectedCliente : null}
        onSuccess={handleSuccess}
      />

      {isEditing && (
        <button onClick={handleCancelEdit}>Cancelar Edição</button>
      )}

      <h2>Clientes cadastrados</h2>
      {clientes.length === 0 && <p>Nenhum cliente cadastrado.</p>}
      {clientes.map((cliente) => (
        <div key={cliente.id} className="card">
          <h3>{cliente.nome}</h3>
          <p>Contato: {cliente.contato}</p>
          <p>
            Endereço: {cliente.logradouro}, {cliente.numero} - {cliente.bairro},{" "}
            {cliente.cidade}/{cliente.uf} - CEP {cliente.cep}
          </p>
          <button onClick={() => handleEdit(cliente)}>Editar</button>
        </div>
      ))}
    </div>
  );
};

export default Clientes;