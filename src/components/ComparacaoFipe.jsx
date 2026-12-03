import React from "react";
import { compararComFipe } from "../utils/formatadores";


const ComparacaoFipe = ({ preco, fipe }) => {
  const comparacao = compararComFipe(preco, fipe);
  if (!comparacao) return null;
  return <span className={`tag ${comparacao.tipo}`}>{comparacao.texto}</span>;
};

export default ComparacaoFipe;
