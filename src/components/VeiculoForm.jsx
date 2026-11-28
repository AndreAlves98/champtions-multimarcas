import React, { useState, useEffect } from "react";
import axios from "axios";

const FIPE_URL = "https://parallelum.com.br/fipe/api/v2/cars";

const vazio = { marca: "", modelo: "", ano: "", preco: "", valorFipe: "" };

// "R$ 50.000,00" -> 50000
const converterPreco = (texto) =>
  Number(texto.replace("R$", "").replace(/\./g, "").replace(",", ".").trim());

const VeiculoForm = ({ veiculo, onSuccess }) => {
  const [form, setForm] = useState(vazio);
  const [marcas, setMarcas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [anos, setAnos] = useState([]);
  const [marcaId, setMarcaId] = useState("");
  const [modeloId, setModeloId] = useState("");
  const [anoId, setAnoId] = useState("");
  const [error, setError] = useState("");

  // Carrega as marcas da FIPE ao abrir a tela
  useEffect(() => {
    const fetchMarcas = async () => {
      try {
        const response = await axios.get(`${FIPE_URL}/brands`);
        setMarcas(response.data);
      } catch (error) {
        setError("Erro ao buscar as marcas: " + error.message);
      }
    };

    fetchMarcas();
  }, []);

  // Ao editar, preenche o formulário com o veículo escolhido
  useEffect(() => {
    setForm(veiculo ? { ...vazio, ...veiculo } : vazio);
    setMarcaId("");
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);
  }, [veiculo]);

  const handleMarca = async (e) => {
    const id = e.target.value;
    const marca = marcas.find((m) => String(m.code) === id);
    setMarcaId(id);
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);
    setForm((atual) => ({
      ...atual,
      marca: marca ? marca.name : "",
      modelo: "",
      ano: "",
      preco: "",
      valorFipe: "",
    }));
    if (!id) return;
    try {
      const response = await axios.get(`${FIPE_URL}/brands/${id}/models`);
      setModelos(response.data);
      setError("");
    } catch (error) {
      setError("Erro ao buscar os modelos: " + error.message);
    }
  };

  const handleModelo = async (e) => {
    const id = e.target.value;
    const modelo = modelos.find((m) => String(m.code) === id);
    setModeloId(id);
    setAnoId("");
    setAnos([]);
    setForm((atual) => ({
      ...atual,
      modelo: modelo ? modelo.name : "",
      ano: "",
      preco: "",
      valorFipe: "",
    }));
    if (!id) return;
    try {
      const response = await axios.get(
        `${FIPE_URL}/brands/${marcaId}/models/${id}/years`
      );
      setAnos(response.data);
      setError("");
    } catch (error) {
      setError("Erro ao buscar os anos: " + error.message);
    }
  };

  // Busca o valor de referência e preenche o preço automaticamente
  const handleAno = async (e) => {
    const id = e.target.value;
    const ano = anos.find((a) => String(a.code) === id);
    setAnoId(id);
    setForm((atual) => ({ ...atual, ano: ano ? ano.name : "" }));
    if (!id) return;
    try {
      const response = await axios.get(
        `${FIPE_URL}/brands/${marcaId}/models/${modeloId}/years/${id}`
      );
      const valor = converterPreco(response.data.price);
      setForm((atual) => ({ ...atual, preco: valor, valorFipe: valor }));
      setError("");
    } catch (error) {
      setError("Erro ao buscar o valor FIPE: " + error.message);
    }
  };

  const handlePreco = (e) => {
    setForm({ ...form, preco: e.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const novoVeiculo = { ...form, preco: Number(form.preco) };
    if (veiculo) {
      onSuccess({ ...novoVeiculo, id: veiculo.id }, "update");
    } else {
      onSuccess({ ...novoVeiculo, id: Date.now() }, "add");
    }
    setForm(vazio);
    setMarcaId("");
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);
  };

  const handleDelete = () => {
    onSuccess(veiculo, "delete");
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="erro">{error}</p>}

      <div>
        <select value={marcaId} onChange={handleMarca}>
          <option value="">Selecione a marca</option>
          {marcas.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <select value={modeloId} onChange={handleModelo} disabled={!marcaId}>
          <option value="">Selecione o modelo</option>
          {modelos.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <select value={anoId} onChange={handleAno} disabled={!modeloId}>
          <option value="">Selecione o ano</option>
          {anos.map((a) => (
            <option key={a.code} value={a.code}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <p>
        Veículo: {form.marca || "-"} | {form.modelo || "-"} | {form.ano || "-"}
      </p>

      <div>
        <input
          type="number"
          step="0.01"
          value={form.preco}
          onChange={handlePreco}
          placeholder="Preço"
          required
        />
      </div>

      <button
        type="submit"
        disabled={!form.marca || !form.modelo || !form.ano}
      >
        {veiculo ? "Atualizar" : "Adicionar"}
      </button>
      {veiculo && (
        <button type="button" onClick={handleDelete}>
          Deletar
        </button>
      )}
    </form>
  );
};

export default VeiculoForm;