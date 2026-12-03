import React from "react";

// Campo reutilizável: rótulo + input (ou select) + dica + mensagem de erro.
// - tipo="select" renderiza um <select> com as <option> recebidas em children
// - acao: elemento (ex.: botão) exibido ao lado do input
const Campo = ({
  id,
  label,
  erro,
  dica,
  acao,
  tipo = "input",
  className = "",
  children,
  ...props
}) => {
  const descricao = erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
  const comum = {
    id,
    "aria-invalid": erro ? "true" : "false",
    "aria-describedby": descricao,
    ...props,
  };

  const controle =
    tipo === "select" ? <select {...comum}>{children}</select> : <input {...comum} />;

  return (
    <div className={`campo ${className}`.trim()}>
      <label htmlFor={id}>{label}</label>
      {acao ? (
        <div className="campo-acao">
          {controle}
          {acao}
        </div>
      ) : (
        controle
      )}
      {erro ? (
        <p className="erro" id={`${id}-erro`} role="alert">
          {erro}
        </p>
      ) : (
        dica && (
          <p className="dica" id={`${id}-dica`}>
            {dica}
          </p>
        )
      )}
    </div>
  );
};

export default Campo;
