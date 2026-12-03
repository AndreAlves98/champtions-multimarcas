// Funções de formatação usadas em várias telas.

export const somenteDigitos = (texto) => String(texto ?? "").replace(/\D/g, "");

// "88801000" -> "88801-000"
export const mascaraCep = (texto) => {
  const d = somenteDigitos(texto).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export const formatarMoeda = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// Remove acentos e deixa minúsculo, para a pesquisa ignorar "á" x "a"
export const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
