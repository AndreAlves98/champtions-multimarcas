import React, { useState, useEffect, useRef } from "react";
import Campo from "./Campo";
import { buscarValorReferencia } from "../services/fipe";
import { formatarMoeda } from "../utils/formatadores";
import { SITUACOES, regrasProposta, validarCampos } from "../utils/validacoes";

const vazio = { clienteId: "", veiculoId: "", valor: "", situacao: "Em análise" };
const fipeVazia = { carregando: false, valor: null, aviso: "" };

const PropostaForm = ({ proposta, clientes, veiculos, onSuccess }) => {
  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState({});
  const [fipe, setFipe] = useState(fipeVazia);
  const consulta = useRef(0); // ignora respostas antigas se a pessoa trocar de veículo

  // Consulta o valor de referência atual do veículo na API FIPE
  const consultarFipe = async (veiculo) => {
    const numero = ++consulta.current;
    if (!veiculo) {
      setFipe(fipeVazia);
      return;
    }
    const salvo = Number(veiculo.valorFipe) || null;
    if (!veiculo.fipe) {
      // Veículo cadastrado antes de guardarmos os códigos da FIPE
      setFipe({ carregando: false, valor: salvo, aviso: "" });
      return;
    }
    setFipe({ carregando: true, valor: null, aviso: "" });
    try {
      const { marca, modelo, ano } = veiculo.fipe;
      const valor = await buscarValorReferencia(marca, modelo, ano);
      if (numero === consulta.current) setFipe({ carregando: false, valor, aviso: "" });
    } catch (error) {
      if (numero === consulta.current) {
        setFipe({
          carregando: false,
          valor: salvo,
          aviso: `${error.message} Usando o valor salvo no cadastro do veículo.`,
        });
      }
    }
  };

  useEffect(() => {
    if (proposta) {
      setForm({
        clienteId: String(proposta.clienteId),
        veiculoId: String(proposta.veiculoId),
        valor: proposta.valor,
        situacao: proposta.situacao,
      });
      consultarFipe(veiculos.find((v) => String(v.id) === String(proposta.veiculoId)));
    } else {
      setForm(vazio);
      consultarFipe(null);
    }
    setErros({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proposta]);

  const atualizar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    if (erros[campo]) {
      setErros((atual) => ({ ...atual, [campo]: regrasProposta[campo](valor) }));
    }
  };

  const handleCliente = (e) => atualizar("clienteId", e.target.value);

  // Ao escolher o veículo, o valor da proposta já vem com o preço dele
  // e o valor de referência é consultado na FIPE
  const handleVeiculo = (e) => {
    const id = e.target.value;
    const veiculo = veiculos.find((v) => String(v.id) === id);
    setForm((atual) => ({ ...atual, veiculoId: id, valor: veiculo ? veiculo.preco : "" }));
    setErros((atual) => ({ ...atual, veiculoId: "", valor: "" }));
    consultarFipe(veiculo);
  };

  const handleValor = (e) => atualizar("valor", e.target.value);
  const handleSituacao = (e) => atualizar("situacao", e.target.value);

  const handleBlur = (campo) => (e) =>
    setErros((atual) => ({ ...atual, [campo]: regrasProposta[campo](e.target.value) }));

  const handleSubmit = (event) => {
    event.preventDefault();

    const novosErros = validarCampos(regrasProposta, form);
    const cliente = clientes.find((c) => String(c.id) === form.clienteId);
    const veiculo = veiculos.find((v) => String(v.id) === form.veiculoId);
    if (!novosErros.clienteId && !cliente) {
      novosErros.clienteId = "Esse cliente não existe mais. Escolha outro.";
    }
    if (!novosErros.veiculoId && !veiculo) {
      novosErros.veiculoId = "Esse veículo não existe mais. Escolha outro.";
    }

    setErros(novosErros);
    const campos = Object.keys(novosErros);
    if (campos.length > 0) {
      document.getElementById(`proposta-${campos[0]}`)?.focus();
      return;
    }

    const novaProposta = {
      clienteId: cliente.id,
      veiculoId: veiculo.id,
      clienteNome: cliente.nome,
      veiculoNome: `${veiculo.marca} ${veiculo.modelo} ${veiculo.ano}`,
      valor: Number(form.valor),
      valorFipe: fipe.valor,
      situacao: form.situacao,
    };

    if (proposta) {
      onSuccess({ ...novaProposta, id: proposta.id }, "update");
    } else {
      onSuccess({ ...novaProposta, id: Date.now() }, "add");
    }
    setForm(vazio);
    setErros({});
    consultarFipe(null);
  };

  const handleDelete = () => {
    if (window.confirm(`Excluir a proposta de ${proposta.clienteNome}?`)) {
      onSuccess(proposta, "delete");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Cadastro de proposta"
      aria-busy={fipe.carregando}
    >
      <div className="linha">
        <Campo
          id="proposta-clienteId"
          label="Cliente"
          tipo="select"
          value={form.clienteId}
          onChange={handleCliente}
          onBlur={handleBlur("clienteId")}
          erro={erros.clienteId}
          required
        >
          <option value="">Selecione o cliente</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </Campo>

        <Campo
          id="proposta-veiculoId"
          label="Veículo"
          tipo="select"
          value={form.veiculoId}
          onChange={handleVeiculo}
          onBlur={handleBlur("veiculoId")}
          erro={erros.veiculoId}
          required
        >
          <option value="">Selecione o veículo</option>
          {veiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.marca} {v.modelo} {v.ano}
            </option>
          ))}
        </Campo>
      </div>

      {form.veiculoId && (
        <div className="fipe-box" aria-live="polite">
          {fipe.carregando ? (
            <p>Consultando valor de referência na FIPE...</p>
          ) : fipe.valor ? (
            <p>
              Valor FIPE de referência: <strong>{formatarMoeda(fipe.valor)}</strong>
            </p>
          ) : (
            <p>Valor FIPE indisponível para este veículo.</p>
          )}
          {fipe.aviso && <p className="erro">{fipe.aviso}</p>}
        </div>
      )}

      <div className="linha">
        <Campo
          id="proposta-valor"
          label="Valor da proposta (R$)"
          type="number"
          step="0.01"
          min="0.01"
          value={form.valor}
          onChange={handleValor}
          onBlur={handleBlur("valor")}
          placeholder="Valor da proposta"
          erro={erros.valor}
          required
        />
        <Campo
          id="proposta-situacao"
          label="Situação"
          tipo="select"
          value={form.situacao}
          onChange={handleSituacao}
          erro={erros.situacao}
        >
          {SITUACOES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Campo>
      </div>

      <div className="acoes">
        <button type="submit" disabled={fipe.carregando}>
          {proposta ? "Atualizar" : "Adicionar"}
        </button>
        {proposta && (
          <button type="button" className="perigo" onClick={handleDelete}>
            Excluir
          </button>
        )}
      </div>
    </form>
  );
};

export default PropostaForm;
