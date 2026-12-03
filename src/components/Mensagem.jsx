import React from "react";

// Aviso de sucesso ou erro (tipo: "sucesso" | "erro")
const Mensagem = ({ mensagem, aoFechar }) => {
  if (!mensagem) return null;
  return (
    <div
      className={`mensagem ${mensagem.tipo}`}
      role={mensagem.tipo === "erro" ? "alert" : "status"}
    >
      <span>{mensagem.texto}</span>
      {aoFechar && (
        <button type="button" className="fechar" aria-label="Fechar mensagem" onClick={aoFechar}>
          ×
        </button>
      )}
    </div>
  );
};

export default Mensagem;
