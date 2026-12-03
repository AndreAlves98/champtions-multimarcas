import React, { useState } from "react";
import ClienteForm from "./ClienteForm";
import Filtros from "./Filtros";
import Mensagem from "./Mensagem";
import useLocalStorage from "../hooks/useLocalStorage";
import useMensagem from "../hooks/useMensagem";
import { normalizar } from "../utils/formatadores";

const Clientes = () => {
  const [clientes, setClientes] = useLocalStorage("clientes", []);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [busca, setBusca] = useState("");
  const [cidade, setCidade] = useState("");
  const [mensagem, mostrarMensagem, limparMensagem] = useMensagem();

  const handleSuccess = (cliente, operation) => {
    if (operation === "add") {
      setClientes((current) => [cliente, ...current]);
      mostrarMensagem("sucesso", "Cliente cadastrado com sucesso!");
    } else if (operation === "update") {
      setClientes((current) =>
        current.map((c) => (c.id === cliente.id ? cliente : c))
      );
      setSelectedCliente(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Cliente atualizado com sucesso!");
    } else if (operation === "delete") {
      setClientes((current) => current.filter((c) => c.id !== cliente.id));
      setSelectedCliente(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Cliente excluído com sucesso!");
    }
  };

  const handleEdit = (cliente) => {
    setSelectedCliente(cliente);
    setIsEditing(true);
    limparMensagem();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedCliente(null);
  };

  const cidades = [...new Set(clientes.map((c) => c.cidade).filter(Boolean))].sort();

  const filtrados = clientes.filter((c) => {
    const texto = normalizar(`${c.nome} ${c.contato} ${c.logradouro} ${c.bairro} ${c.cidade}`);
    return texto.includes(normalizar(busca)) && (!cidade || c.cidade === cidade);
  });

  return (
    <main className="pagina">
      <h1>Clientes</h1>

      <Mensagem mensagem={mensagem} aoFechar={limparMensagem} />

      <ClienteForm
        cliente={isEditing ? selectedCliente : null}
        onSuccess={handleSuccess}
      />

      {isEditing && (
        <button type="button" className="secundario" onClick={handleCancelEdit}>
          Cancelar edição
        </button>
      )}

      <h2>Clientes cadastrados</h2>

      {clientes.length > 0 && (
        <Filtros
          busca={busca}
          aoBuscar={setBusca}
          placeholder="Nome, contato, rua, bairro ou cidade"
          rotuloFiltro="Cidade"
          filtro={cidade}
          aoFiltrar={setCidade}
          opcoes={cidades}
          total={filtrados.length}
          totalGeral={clientes.length}
          nomePlural="clientes"
        />
      )}

      {clientes.length === 0 && <p>Nenhum cliente cadastrado.</p>}
      {clientes.length > 0 && filtrados.length === 0 && (
        <p>Nenhum cliente encontrado com esses filtros.</p>
      )}

      {filtrados.map((cliente) => (
        <div key={cliente.id} className="card">
          <h3>{cliente.nome}</h3>
          <p>Contato: {cliente.contato}</p>
          <p>
            Endereço: {cliente.logradouro}, {cliente.numero} - {cliente.bairro},{" "}
            {cliente.cidade}/{cliente.uf} - CEP {cliente.cep}
          </p>
          <button type="button" onClick={() => handleEdit(cliente)}>
            Editar
          </button>
        </div>
      ))}
    </main>
  );
};

export default Clientes;