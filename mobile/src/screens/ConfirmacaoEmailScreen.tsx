import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Destaque } from "../components/Destaque";
import { Tela } from "../components/Tela";
import { Botao, Carregando } from "../components/ui";
import type { RootStackParamList } from "../navigation/types";
import { confirmarEmail, getApiErrorMessage } from "../services/auth";

export function ConfirmacaoEmailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "ConfirmacaoEmail">>();
  const token = route.params?.token;
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "erro">(token ? "loading" : "idle");
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let ativo = true;
    confirmarEmail(token)
      .then((data) => {
        if (!ativo) return;
        setStatus("ok");
        setMensagem(data.message || "Sua conta está ativa.");
      })
      .catch((error) => {
        if (!ativo) return;
        setStatus("erro");
        setMensagem(getApiErrorMessage(error, "O link pode ter expirado."));
      });
    return () => {
      ativo = false;
    };
  }, [token]);

  return (
    <Tela titulo="">
      {status === "loading" ? <Carregando texto="Confirmando…" /> : null}
      {status === "idle" ? <Destaque icone="mail-unread-outline" titulo="Confirme seu e-mail" texto="Abra o link que enviamos para ativar a conta." /> : null}
      {status === "ok" ? <Destaque icone="checkmark-circle-outline" tom="verde" titulo="Tudo certo!" texto={mensagem || undefined} /> : null}
      {status === "erro" ? <Destaque icone="alert-circle-outline" tom="vermelho" titulo="Não deu para confirmar" texto={mensagem || undefined} /> : null}
      {status !== "loading" ? <Botao titulo="Ir para o login" onPress={() => navigation.navigate("Login")} /> : null}
    </Tela>
  );
}
