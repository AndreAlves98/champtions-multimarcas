import { useState, useRef, useEffect, useCallback } from "react";

// Mensagem de sucesso/erro que some sozinha depois de alguns segundos
const useMensagem = (tempo = 4000) => {
  const [mensagem, setMensagem] = useState(null);
  const timer = useRef(null);

  const limpar = useCallback(() => {
    clearTimeout(timer.current);
    setMensagem(null);
  }, []);

  const mostrar = useCallback(
    (tipo, texto) => {
      clearTimeout(timer.current);
      setMensagem({ tipo, texto });
      timer.current = setTimeout(() => setMensagem(null), tempo);
    },
    [tempo]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return [mensagem, mostrar, limpar];
};

export default useMensagem;
