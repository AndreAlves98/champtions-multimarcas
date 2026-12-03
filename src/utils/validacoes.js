import { somenteDigitos } from "./formatadores";

export const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

export const SITUACOES = ["Em análise", "Aprovada", "Recusada", "Concluída"];

// Letras (com acento), separadas por espaço, apóstrofo, ponto ou hífen
const REGEX_NOME = /^\p{L}+(?:[ '.-]\p{L}+)*$/u;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TEXTO_ENDERECO = /^[\p{L}\p{N} .,'ºª°\-/]+$/u;
const REGEX_NUMERO = /^(\d{1,6}[A-Za-z]?|s\/?n)$/i;

// Cada função devolve "" quando está tudo certo, ou a mensagem de erro.

export const validarNome = (valor) => {
  const t = String(valor ?? "").trim().replace(/\s+/g, " ");
  if (!t) return "Informe o nome completo.";
  if (!REGEX_NOME.test(t)) return "Use apenas letras e espaços (sem números ou símbolos).";
  if (!t.includes(" ")) return "Informe nome e sobrenome.";
  if (t.length < 5) return "O nome está muito curto.";
  if (t.length > 80) return "O nome pode ter no máximo 80 caracteres.";
  return "";
};

export const validarContato = (valor) => {
  const t = String(valor ?? "").trim();
  if (!t) return "Informe um telefone ou e-mail.";
  if (t.includes("@")) {
    return REGEX_EMAIL.test(t) ? "" : "E-mail inválido. Ex.: nome@email.com";
  }
  const msg = "Telefone inválido. Use DDD + número. Ex.: (48) 99999-9999";
  if (!/^[\d\s()+-]+$/.test(t)) return msg;
  const d = somenteDigitos(t);
  const tamanhoOk = d.length === 10 || (d.length === 11 && d[2] === "9");
  if (!tamanhoOk || !/^[1-9][1-9]/.test(d) || /^(\d)\1+$/.test(d)) return msg;
  return "";
};

export const validarCep = (valor) => {
  const t = String(valor ?? "").trim();
  if (!t) return "Informe o CEP.";
  if (!/^[\d-]+$/.test(t)) return "O CEP deve ter apenas números.";
  if (somenteDigitos(t).length !== 8) return "O CEP deve ter 8 números. Ex.: 88801-000";
  return "";
};

const validarTextoEndereco = (rotulo, min, max) => (valor) => {
  const t = String(valor ?? "").trim();
  if (!t) return `Informe ${rotulo}.`;
  if (t.length < min) return `Informe ${rotulo} completo.`;
  if (t.length > max) return `Máximo de ${max} caracteres.`;
  if (!/\p{L}/u.test(t) || !REGEX_TEXTO_ENDERECO.test(t)) {
    return `${rotulo[0].toUpperCase()}${rotulo.slice(1)} inválido.`;
  }
  return "";
};

export const validarNumero = (valor) => {
  const t = String(valor ?? "").trim();
  if (!t) return "Informe o número.";
  return REGEX_NUMERO.test(t) ? "" : "Use números, ex.: 120, 45A ou S/N.";
};

export const validarCidade = (valor) => {
  const t = String(valor ?? "").trim();
  if (!t) return "Informe a cidade (busque pelo CEP).";
  return REGEX_NOME.test(t) ? "" : "Cidade inválida.";
};

export const validarUf = (valor) => {
  const t = String(valor ?? "").trim().toUpperCase();
  if (!t) return "Informe a UF.";
  return UFS.includes(t) ? "" : "UF inválida. Ex.: SC";
};

export const validarValor = (valor, rotulo = "valor") => {
  if (valor === "" || valor === null || valor === undefined) return `Informe o ${rotulo}.`;
  const n = Number(valor);
  if (!Number.isFinite(n)) return `O ${rotulo} deve ser um número.`;
  if (n <= 0) return `O ${rotulo} deve ser maior que zero.`;
  if (n > 100000000) return `O ${rotulo} está alto demais.`;
  return "";
};

const obrigatorio = (mensagem) => (valor) => (String(valor ?? "").trim() ? "" : mensagem);

// ===== Regras de cada cadastro (a ordem é a ordem dos campos na tela) =====
export const regrasCliente = {
  nome: validarNome,
  contato: validarContato,
  cep: validarCep,
  logradouro: validarTextoEndereco("a rua", 3, 100),
  numero: validarNumero,
  bairro: validarTextoEndereco("o bairro", 2, 60),
  cidade: validarCidade,
  uf: validarUf,
};

export const regrasVeiculo = {
  marca: obrigatorio("Selecione a marca."),
  modelo: obrigatorio("Selecione o modelo."),
  ano: obrigatorio("Selecione o ano."),
  valorFipe: obrigatorio("Selecione marca, modelo e ano para obter o valor FIPE."),
  preco: (v) => validarValor(v, "preço"),
};

export const regrasProposta = {
  clienteId: obrigatorio("Selecione o cliente."),
  veiculoId: obrigatorio("Selecione o veículo."),
  valor: (v) => validarValor(v, "valor da proposta"),
  situacao: (v) => (SITUACOES.includes(v) ? "" : "Selecione uma situação válida."),
};

// Roda todas as regras e devolve só os campos com erro: { nome: "mensagem", ... }
export const validarCampos = (regras, form) => {
  const erros = {};
  Object.keys(regras).forEach((campo) => {
    const mensagem = regras[campo](form[campo]);
    if (mensagem) erros[campo] = mensagem;
  });
  return erros;
};
