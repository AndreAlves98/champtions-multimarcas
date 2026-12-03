import React, { useState, useEffect } from "react";
import Campo from "./Campo";
import { buscarEnderecoPorCep } from "../services/viaCep";
import { mascaraCep, somenteDigitos } from "../utils/formatadores";
import { regrasCliente, validarCampos, validarCep } from "../utils/validacoes";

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
  const [erros, setErros] = useState({});
  const [erroCep, setErroCep] = useState("");
  const [buscandoCep, setBuscandoCep] = useState(false);
  // Só deixa salvar depois que o CEP foi confirmado na API ViaCEP
  const [cepConfirmado, setCepConfirmado] = useState(false);

  useEffect(() => {
    setForm(cliente ? { ...vazio, ...cliente } : vazio);
    setErros({});
    setErroCep("");
    setCepConfirmado(Boolean(cliente));
  }, [cliente]);

  // Integração com a API ViaCEP
  const buscarCep = async (cepTexto = form.cep) => {
    const erroFormato = validarCep(cepTexto);
    if (erroFormato) {
      setErros((atual) => ({ ...atual, cep: erroFormato }));
      return;
    }
    setBuscandoCep(true);
    setErroCep("");
    try {
      const dados = await buscarEnderecoPorCep(somenteDigitos(cepTexto));
      setForm((atual) => ({
        ...atual,
        logradouro: dados.logradouro || "",
        bairro: dados.bairro || "",
        cidade: dados.localidade,
        uf: dados.uf,
      }));
      setErros((atual) => ({
        ...atual,
        cep: "",
        logradouro: "",
        bairro: "",
        cidade: "",
        uf: "",
      }));
      setCepConfirmado(true);
    } catch (error) {
      setErroCep(error.message);
      setCepConfirmado(false);
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let valor = e.target.value;
    if (name === "cep") valor = mascaraCep(valor);

    setForm((atual) => ({ ...atual, [name]: valor }));

    // Depois que um erro apareceu, ele é revalidado enquanto a pessoa digita
    if (erros[name]) {
      setErros((atual) => ({ ...atual, [name]: regrasCliente[name](valor) }));
    }

    if (name === "cep") {
      setCepConfirmado(false);
      setErroCep("");
      if (somenteDigitos(valor).length === 8) buscarCep(valor);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErros((atual) => ({ ...atual, [name]: regrasCliente[name](value) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const novosErros = validarCampos(regrasCliente, form);
    setErros(novosErros);
    const campos = Object.keys(novosErros);
    if (campos.length > 0) {
      document.getElementById(`cliente-${campos[0]}`)?.focus();
      return;
    }
    if (!cepConfirmado) {
      setErroCep("Clique em “Buscar CEP” para confirmar o endereço.");
      document.getElementById("cliente-cep")?.focus();
      return;
    }

    const dados = {
      ...form,
      nome: form.nome.trim().replace(/\s+/g, " "),
      contato: form.contato.trim(),
      logradouro: form.logradouro.trim(),
      numero: form.numero.trim().toUpperCase(),
      bairro: form.bairro.trim(),
      cidade: form.cidade.trim(),
      uf: form.uf.trim().toUpperCase(),
    };

    if (cliente) {
      onSuccess({ ...dados, id: cliente.id }, "update");
    } else {
      onSuccess({ ...dados, id: Date.now() }, "add");
    }
    setForm(vazio);
    setErros({});
    setCepConfirmado(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Excluir o cliente ${cliente.nome}?`)) {
      onSuccess(cliente, "delete");
    }
  };

  const comum = (name) => ({
    id: `cliente-${name}`,
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: handleBlur,
    erro: erros[name],
    required: true,
  });

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Cadastro de cliente">
      <div className="linha">
        <Campo {...comum("nome")} label="Nome completo" maxLength={80} autoComplete="off" />
        <Campo
          {...comum("contato")}
          label="Contato (telefone com DDD ou e-mail)"
          maxLength={80}
          autoComplete="off"
        />
      </div>

      <div className="linha">
        <Campo
          {...comum("cep")}
          erro={erros.cep || erroCep}
          label="CEP"
          placeholder="00000-000"
          inputMode="numeric"
          maxLength={9}
          autoComplete="off"
          dica={cepConfirmado ? "✓ Endereço confirmado pelo ViaCEP" : undefined}
          acao={
            <button
              type="button"
              className="secundario"
              onClick={() => buscarCep()}
              disabled={buscandoCep}
            >
              {buscandoCep ? "Buscando..." : "Buscar CEP"}
            </button>
          }
        />
      </div>

      <div className="linha">
        <Campo {...comum("logradouro")} label="Rua" maxLength={100} autoComplete="off" />
        <Campo
          {...comum("numero")}
          label="Número"
          className="pequeno"
          maxLength={7}
          autoComplete="off"
        />
      </div>

      <div className="linha">
        <Campo {...comum("bairro")} label="Bairro" maxLength={60} autoComplete="off" />
        {/* Cidade e UF vêm sempre do ViaCEP, por isso são somente leitura */}
        <Campo
          {...comum("cidade")}
          label="Cidade"
          readOnly
          placeholder="Preenchida pelo CEP"
        />
        <Campo
          {...comum("uf")}
          label="UF"
          className="pequeno"
          readOnly
          maxLength={2}
        />
      </div>

      <div className="acoes">
        <button type="submit">{cliente ? "Atualizar" : "Adicionar"}</button>
        {cliente && (
          <button type="button" className="perigo" onClick={handleDelete}>
            Excluir
          </button>
        )}
      </div>
    </form>
  );
};

export default ClienteForm;
