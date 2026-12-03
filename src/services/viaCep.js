import axios from "axios";

const api = axios.create({ baseURL: "https://viacep.com.br/ws", timeout: 8000 });

// Recebe o CEP só com 8 números e devolve o endereço
export const buscarEnderecoPorCep = async (cep) => {
  let dados;
  try {
    const response = await api.get(`/${cep}/json/`);
    dados = response.data;
  } catch (error) {
    throw new Error("Não foi possível consultar o CEP. Verifique a conexão e tente novamente.");
  }
  if (dados.erro) throw new Error("CEP não encontrado.");
  return dados;
};
