import React, { useState, useEffect } from "react";
import axios from "axios";

const vazio = {
  nome: "",
  contato: "",
  cep: "",
  logradouro: "",
  numero: "",
  bairro: "",
  cidade: "",
  uf: "",
};

const ClienteForm = ({ cliente, onSuccess }) => {
  const [form, setForm] = useState(vazio);
  const [erroCep, setErroCep] = useState("");

  useEffect(() => {
    setForm(cliente ? { ...vazio, ...cliente } : vazio);
    setErroCep("");
  }, [cliente]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Integração com a API ViaCEP
  const buscarCep = async () => {
    const cep = form.cep.replace(/\D/g, "");
    if (cep.length !== 8) {
      setErroCep("O CEP deve ter 8 números");
      return;
    }
    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
      if (response.data.erro) {
        setErroCep("CEP não encontrado");
        return;
      }
      setErroCep("");
      setForm((atual) => ({
        ...atual,
        logradouro: response.data.logradouro,
        bairro: response.data.bairro,
        cidade: response.data.localidade,
        uf: response.data.uf,
      }));
    } catch (error) {
      setErroCep("Erro ao buscar o CEP: " + error.message);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (cliente) {
      onSuccess({ ...form, id: cliente.id }, "update");
    } else {
      onSuccess({ ...form, id: Date.now() }, "add");
    }
    setForm(vazio);
  };

  const handleDelete = () => {
    onSuccess(cliente, "delete");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          type="text"
          name="nome"
          value={form.nome}
          onChange={handleChange}
          placeholder="Nome"
          required
        />
      </div>
      <div>
        <input
          type="text"
          name="contato"
          value={form.contato}
          onChange={handleChange}
          placeholder="Contato (telefone ou e-mail)"
          required
        />
      </div>
      <div>
        <input
          type="text"
          name="cep"
          value={form.cep}
          onChange={handleChange}
          placeholder="CEP"
          maxLength={9}
          required
        />
        <button type="button" onClick={buscarCep}>
          Buscar CEP
        </button>
        {erroCep && <p className="erro">{erroCep}</p>}
      </div>
      <div>
        <input
          type="text"
          name="logradouro"
          value={form.logradouro}
          onChange={handleChange}
          placeholder="Rua"
          required
        />
        <input
          type="text"
          name="numero"
          value={form.numero}
          onChange={handleChange}
          placeholder="Número"
          required
        />
      </div>
      <div>
        <input
          type="text"
          name="bairro"
          value={form.bairro}
          onChange={handleChange}
          placeholder="Bairro"
          required
        />
        <input
          type="text"
          name="cidade"
          value={form.cidade}
          onChange={handleChange}
          placeholder="Cidade"
          required
        />
        <input
          type="text"
          name="uf"
          value={form.uf}
          onChange={handleChange}
          placeholder="UF"
          maxLength={2}
          required
        />
      </div>

      <button type="submit">{cliente ? "Atualizar" : "Adicionar"}</button>
      {cliente && (
        <button type="button" onClick={handleDelete}>
          Deletar
        </button>
      )}
    </form>
  );
};

export default ClienteForm;