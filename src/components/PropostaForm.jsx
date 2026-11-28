import React, { useState, useEffect } from "react";

const vazio = { clienteId: "", veiculoId: "", valor: "", situacao: "Em análise" };

const PropostaForm = ({ proposta, clientes, veiculos, onSuccess }) => {
  const [form, setForm] = useState(vazio);

  useEffect(() => {
    setForm(
      proposta
        ? {
            clienteId: String(proposta.clienteId),
            veiculoId: String(proposta.veiculoId),
            valor: proposta.valor,
            situacao: proposta.situacao,
          }
        : vazio
    );
  }, [proposta]);

  const handleCliente = (e) => {
    setForm({ ...form, clienteId: e.target.value });
  };

  // Ao escolher o veículo, o valor da proposta já vem com o preço dele
  const handleVeiculo = (e) => {
    const id = e.target.value;
    const veiculo = veiculos.find((v) => String(v.id) === id);
    setForm({ ...form, veiculoId: id, valor: veiculo ? veiculo.preco : "" });
  };

  const handleValor = (e) => {
    setForm({ ...form, valor: e.target.value });
  };

  const handleSituacao = (e) => {
    setForm({ ...form, situacao: e.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cliente = clientes.find((c) => String(c.id) === form.clienteId);
    const veiculo = veiculos.find((v) => String(v.id) === form.veiculoId);

    const novaProposta = {
      clienteId: cliente.id,
      veiculoId: veiculo.id,
      clienteNome: cliente.nome,
      veiculoNome: `${veiculo.marca} ${veiculo.modelo} ${veiculo.ano}`,
      valor: Number(form.valor),
      situacao: form.situacao,
    };

    if (proposta) {
      onSuccess({ ...novaProposta, id: proposta.id }, "update");
    } else {
      onSuccess({ ...novaProposta, id: Date.now() }, "add");
    }
    setForm(vazio);
  };

  const handleDelete = () => {
    onSuccess(proposta, "delete");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <select value={form.clienteId} onChange={handleCliente} required>
          <option value="">Selecione o cliente</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>

      <div>
        <select value={form.veiculoId} onChange={handleVeiculo} required>
          <option value="">Selecione o veículo</option>
          {veiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.marca} {v.modelo} {v.ano}
            </option>
          ))}
        </select>
      </div>

      <div>
        <input
          type="number"
          step="0.01"
          value={form.valor}
          onChange={handleValor}
          placeholder="Valor da proposta"
          required
        />
      </div>

      <div>
        <select value={form.situacao} onChange={handleSituacao}>
          <option value="Em análise">Em análise</option>
          <option value="Aprovada">Aprovada</option>
          <option value="Recusada">Recusada</option>
          <option value="Concluída">Concluída</option>
        </select>
      </div>

      <button type="submit">{proposta ? "Atualizar" : "Adicionar"}</button>
      {proposta && (
        <button type="button" onClick={handleDelete}>
          Deletar
        </button>
      )}
    </form>
  );
};

export default PropostaForm;
