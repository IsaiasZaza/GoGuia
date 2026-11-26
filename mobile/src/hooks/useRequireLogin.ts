import { useNavigation } from "@react-navigation/native";
import { useCallback } from "react";
import { isLoggedIn, type UserTipo } from "../services/auth";
import { useAuth } from "../components/AuthContext";

export type ResultadoLogin = "ok" | "redirecionado" | "tipo-invalido";

interface Opcoes {
  motivo: string;
  voltarPara?: string;
  tipos?: UserTipo[];
}

export function useRequireLogin() {
  const navigation = useNavigation();
  const { user } = useAuth();

  return useCallback(
    ({ motivo, voltarPara, tipos }: Opcoes): ResultadoLogin => {
      if (!isLoggedIn()) {
        navigation.navigate("Login", { motivo, redirect: voltarPara });
        return "redirecionado";
      }
      const conta = user;
      if (tipos && conta && !tipos.includes(conta.tipo)) return "tipo-invalido";
      return "ok";
    },
    [navigation, user]
  );
}
