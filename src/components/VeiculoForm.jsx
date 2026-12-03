import React, { useState, useEffect, useCallback } from "react";
import Campo from "./Campo";
import {
  listarMarcas,
  listarModelos,
  listarAnos,
  buscarValorReferencia,
} from "../services/fipe";
import { formatarMoeda } from "../utils/formatadores";
import { regrasVeiculo, validarCampos } from "../utils/validacoes";

// fipe guarda os códigos escolhidos na API, para consultar o valor de novo depois
const vazio = { marca: "", modelo: "", ano: "", preco: "", valorFipe: "", fipe: null };

const VeiculoForm = ({ veiculo, onSuccess }) => {
  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [marcas, setMarcas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [anos, setAnos] = useState([]);
  const [marcaId, setMarcaId] = useState("");
  const [modeloId, setModeloId] = useState("");
  const [anoId, setAnoId] = useState("");
  const [carregando, setCarregando] = useState({
    marcas: false,
    modelos: false,
    anos: false,
    valor: false,
  });

  const carregar = useCallback(
    (chave, valor) => setCarregando((atual) => ({ ...atual, [chave]: valor })),
    []
  );

  // Carrega as marcas da FIPE ao abrir a tela
  useEffect(() => {
    let ativo = true;
    const fetchMarcas = async () => {
      carregar("marcas", true);
      try {
        const dados = await listarMarcas();
        if (ativo) setMarcas(dados);
      } catch (error) {
        if (ativo) setErroApi(error.message);
      } finally {
        if (ativo) carregar("marcas", false);
      }
    };
    fetchMarcas();
    return () => {
      ativo = false;
    };
  }, [carregar]);

  // Ao editar, preenche o formulário e os selects com o veículo escolhido
  useEffect(() => {
    let ativo = true;
    setForm(veiculo ? { ...vazio, ...veiculo } : vazio);
    setErros({});
    setErroApi("");
    setMarcaId("");
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);

    const f = veiculo?.fipe;
    if (f) {
      const preencherSelects = async () => {
        carregar("modelos", true);
        try {
          const [listaModelos, listaAnos] = await Promise.all([
            listarModelos(f.marca),
            listarAnos(f.marca, f.modelo),
          ]);
          if (!ativo) return;
          setModelos(listaModelos);
          setAnos(listaAnos);
          setMarcaId(String(f.marca));
          setModeloId(String(f.modelo));
          setAnoId(String(f.ano));
        } catch (error) {
          if (ativo) setErroApi(error.message);
        } finally {
          if (ativo) carregar("modelos", false);
        }
      };
      preencherSelects();
    }
    return () => {
      ativo = false;
    };
  }, [veiculo, carregar]);

  const handleMarca = async (e) => {
    const id = e.target.value;
    const marca = marcas.find((m) => String(m.code) === id);
    setMarcaId(id);
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);
    setErroApi("");
    setErros((atual) => ({ ...atual, marca: "", modelo: "", ano: "", valorFipe: "" }));
    setForm((atual) => ({
      ...atual,
      marca: marca ? marca.name : "",
      modelo: "",
      ano: "",
      preco: "",
      valorFipe: "",
      fipe: null,
    }));
    if (!id) return;
    carregar("modelos", true);
    try {
      setModelos(await listarModelos(id));
    } catch (error) {
      setErroApi(error.message);
    } finally {
      carregar("modelos", false);
    }
  };

  const handleModelo = async (e) => {
    const id = e.target.value;
    const modelo = modelos.find((m) => String(m.code) === id);
    setModeloId(id);
    setAnoId("");
    setAnos([]);
    setErroApi("");
    setErros((atual) => ({ ...atual, modelo: "", ano: "", valorFipe: "" }));
    setForm((atual) => ({
      ...atual,
      modelo: modelo ? modelo.name : "",
      ano: "",
      preco: "",
      valorFipe: "",
      fipe: null,
    }));
    if (!id) return;
    carregar("anos", true);
    try {
      setAnos(await listarAnos(marcaId, id));
    } catch (error) {
      setErroApi(error.message);
    } finally {
      carregar("anos", false);
    }
  };

  // Busca o valor de referência e preenche o preço automaticamente
  const handleAno = async (e) => {
    const id = e.target.value;
    const ano = anos.find((a) => String(a.code) === id);
    setAnoId(id);
    setErroApi("");
    setErros((atual) => ({ ...atual, ano: "", valorFipe: "" }));
    setForm((atual) => ({
      ...atual,
      ano: ano ? ano.name : "",
      preco: "",
      valorFipe: "",
      fipe: null,
    }));
    if (!id) return;
    carregar("valor", true);
    try {
      const valor = await buscarValorReferencia(marcaId, modeloId, id);
      setForm((atual) => ({
        ...atual,
        preco: valor,
        valorFipe: valor,
        fipe: { marca: marcaId, modelo: modeloId, ano: id },
      }));
    } catch (error) {
      setErroApi(error.message);
    } finally {
      carregar("valor", false);
    }
  };

  const handlePreco = (e) => {
    const valor = e.target.value;
    setForm((atual) => ({ ...atual, preco: valor }));
    if (erros.preco) {
      setErros((atual) => ({ ...atual, preco: regrasVeiculo.preco(valor) }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const novosErros = validarCampos(regrasVeiculo, form);
    setErros(novosErros);
    const campos = Object.keys(novosErros);
    if (campos.length > 0) {
      const alvo = campos[0] === "valorFipe" ? "ano" : campos[0];
      document.getElementById(`veiculo-${alvo}`)?.focus();
      return;
    }

    const novoVeiculo = { ...form, preco: Number(form.preco) };
    if (veiculo) {
      onSuccess({ ...novoVeiculo, id: veiculo.id }, "update");
    } else {
      onSuccess({ ...novoVeiculo, id: Date.now() }, "add");
    }
    setForm(vazio);
    setErros({});
    setMarcaId("");
    setModeloId("");
    setAnoId("");
    setModelos([]);
    setAnos([]);
  };

  const handleDelete = () => {
    if (window.confirm(`Excluir o veículo ${veiculo.marca} ${veiculo.modelo}?`)) {
      onSuccess(veiculo, "delete");
    }
  };

  const ocupado = carregando.valor;

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Cadastro de veículo" aria-busy={ocupado}>
      {erroApi && (
        <p className="erro" role="alert">
          {erroApi}
        </p>
      )}

      <div className="linha">
        <Campo
          id="veiculo-marca"
          label="Marca"
          tipo="select"
          value={marcaId}
          onChange={handleMarca}
          disabled={carregando.marcas}
          erro={erros.marca}
          required
        >
          <option value="">
            {carregando.marcas ? "Carregando marcas..." : "Selecione a marca"}
          </option>
          {marcas.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </Campo>

        <Campo
          id="veiculo-modelo"
          label="Modelo"
          tipo="select"
          value={modeloId}
          onChange={handleModelo}
          disabled={!marcaId || carregando.modelos}
          erro={erros.modelo}
          required
        >
          <option value="">
            {carregando.modelos ? "Carregando modelos..." : "Selecione o modelo"}
          </option>
          {modelos.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </Campo>

        <Campo
          id="veiculo-ano"
          label="Ano"
          tipo="select"
          value={anoId}
          onChange={handleAno}
          disabled={!modeloId || carregando.anos}
          erro={erros.ano || erros.valorFipe}
          required
        >
          <option value="">
            {carregando.anos ? "Carregando anos..." : "Selecione o ano"}
          </option>
          {anos.map((a) => (
            <option key={a.code} value={a.code}>
              {a.name}
            </option>
          ))}
        </Campo>
      </div>

      <p className="resumo" aria-live="polite">
        Veículo: {form.marca || "-"} | {form.modelo || "-"} | {form.ano || "-"}
        {carregando.valor && " — consultando valor FIPE..."}
      </p>

      <div className="linha">
        <Campo
          id="veiculo-preco"
          label="Preço de venda (R$)"
          type="number"
          step="0.01"
          min="0.01"
          value={form.preco}
          onChange={handlePreco}
          onBlur={(e) =>
            setErros((atual) => ({ ...atual, preco: regrasVeiculo.preco(e.target.value) }))
          }
          placeholder="Preço"
          erro={erros.preco}
          required
        />
        <div className="campo">
          <span className="rotulo">Valor FIPE de referência</span>
          <p className="valor-fipe">
            {form.valorFipe ? formatarMoeda(form.valorFipe) : "—"}
          </p>
        </div>
      </div>

      <div className="acoes">
        <button type="submit" disabled={ocupado}>
          {veiculo ? "Atualizar" : "Adicionar"}
        </button>
        {veiculo && (
          <button type="button" className="perigo" onClick={handleDelete}>
            Excluir
          </button>
        )}
      </div>
    </form>
  );
};

export default VeiculoForm;
