import { useState, useEffect } from "react";

// key: nome com que o dado é salvo no navegador ex: clientes
// initialValue: valor usado quando ainda não existe nada salvo ex: []
const useLocalStorage = (key, initialValue) => {

 const [value, setValue] = useState(() => {

    //busca o valor saldo com essa chave, se não tiver retorna valor padrão.
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch (error) {
      console.log("Erro ao ler o localStorage", error);
      return initialValue;
    }
  });


  
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log("Erro ao salvar no localStorage", error);
    }
  }, [key, value]);

  return [value, setValue];
};

export default useLocalStorage;
