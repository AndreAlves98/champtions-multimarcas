import React, { useState } from "react";
import VeiculoForm from "./VeiculoForm";
import Filtros from "./Filtros";
import Mensagem from "./Mensagem";
import useLocalStorage from "../hooks/useLocalStorage";
import useMensagem from "../hooks/useMensagem";
import { formatarMoeda, normalizar } from "../utils/formatadores";

const Veiculos = () => {
  const [veiculos, setVeiculos] = useLocalStorage("veiculos", []);
  const [selectedVeiculo, setSelectedVeiculo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [busca, setBusca] = useState("");
  const [marca, setMarca] = useState("");
  const [mensagem, mostrarMensagem, limparMensagem] = useMensagem();

  const handleSuccess = (veiculo, operation) => {
    if (operation === "add") {
      setVeiculos((current) => [veiculo, ...current]);
      mostrarMensagem("sucesso", "Veículo cadastrado com sucesso!");
    } else if (operation === "update") {
      setVeiculos((current) =>
        current.map((v) => (v.id === veiculo.id ? veiculo : v))
      );
      setSelectedVeiculo(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Veículo atualizado com sucesso!");
    } else if (operation === "delete") {
      setVeiculos((current) => current.filter((v) => v.id !== veiculo.id));
      setSelectedVeiculo(null);
      setIsEditing(false);
      mostrarMensagem("sucesso", "Veículo excluído com sucesso!");
    }
  };

  const handleEdit = (veiculo) => {
    setSelectedVeiculo(veiculo);
    setIsEditing(true);
    limparMensagem();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedVeiculo(null);
  };

  const marcas = [...new Set(veiculos.map((v) => v.marca).filter(Boolean))].sort();

  const filtrados = veiculos.filter((v) => {
    const texto = normalizar(`${v.marca} ${v.modelo} ${v.ano}`);
    return texto.includes(normalizar(busca)) && (!marca || v.marca === marca);
  });

  return (
    <main className="pagina">
      <h1>Veículos</h1>

      <Mensagem mensagem={mensagem} aoFechar={limparMensagem} />

      <VeiculoForm
        veiculo={isEditing ? selectedVeiculo : null}
        onSuccess={handleSuccess}
      />

      {isEditing && (
        <button type="button" className="secundario" onClick={handleCancelEdit}>
          Cancelar edição
        </button>
      )}

      <h2>Veículos cadastrados</h2>

      {veiculos.length > 0 && (
        <Filtros
          busca={busca}
          aoBuscar={setBusca}
          placeholder="Marca, modelo ou ano"
          rotuloFiltro="Marca"
          filtro={marca}
          aoFiltrar={setMarca}
          opcoes={marcas}
          total={filtrados.length}
          totalGeral={veiculos.length}
          nomePlural="veículos"
        />
      )}

      {veiculos.length === 0 && <p>Nenhum veículo cadastrado.</p>}
      {veiculos.length > 0 && filtrados.length === 0 && (
        <p>Nenhum veículo encontrado com esses filtros.</p>
      )}

      {filtrados.map((veiculo) => (
        <div key={veiculo.id} className="card">
          <h3>
            {veiculo.marca} {veiculo.modelo}
          </h3>
          <p>Ano: {veiculo.ano}</p>
          <p>Preço: {formatarMoeda(veiculo.preco)}</p>
          <p>
            Valor FIPE: {formatarMoeda(veiculo.valorFipe)}
          </p>
          <button type="button" onClick={() => handleEdit(veiculo)}>
            Editar
          </button>
        </div>
      ))}
    </main>
  );
};

export default Veiculos;
