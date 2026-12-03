import axios from "axios";

const api = axios.create({
  baseURL: "https://parallelum.com.br/fipe/api/v2/cars",
  timeout: 10000,
});

const consultar = async (caminho, acao) => {
  try {
    const response = await api.get(caminho);
    return response.data;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error("Limite de consultas da FIPE atingido. Tente novamente mais tarde.");
    }
    throw new Error(`Não foi possível ${acao}. Verifique a conexão e tente novamente.`);
  }
};

// "R$ 50.000,00" -> 50000
export const converterPreco = (texto) =>
  Number(String(texto).replace("R$", "").replace(/\./g, "").replace(",", ".").trim());

export const listarMarcas = () => consultar("/brands", "carregar as marcas");

export const listarModelos = (marca) =>
  consultar(`/brands/${marca}/models`, "carregar os modelos");

export const listarAnos = (marca, modelo) =>
  consultar(`/brands/${marca}/models/${modelo}/years`, "carregar os anos");

// Devolve o valor de referência já como número
export const buscarValorReferencia = async (marca, modelo, ano) => {
  const dados = await consultar(
    `/brands/${marca}/models/${modelo}/years/${ano}`,
    "buscar o valor FIPE"
  );
  return converterPreco(dados.price);
};
