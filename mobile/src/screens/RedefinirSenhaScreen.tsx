import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useState } from "react";
import { Destaque } from "../components/Destaque";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo } from "../components/ui";
import type { RootStackParamList } from "../navigation/types";
import { getApiErrorMessage, redefinirSenha } from "../services/auth";

export function RedefinirSenhaScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "RedefinirSenha">>();
  const token = route.params?.token || "";
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  const enviar = async () => {
    setErro(null);
    if (!token) {
      setErro("Link inválido. Peça um novo.");
      return;
    }
    if (novaSenha.length < 8) {
      setErro("Use pelo menos 8 caracteres.");
      return;
    }
    if (novaSenha !== confirmar) {
      setErro("As senhas não são iguais.");
      return;
    }
    setLoading(true);
    try {
      await redefinirSenha(token, novaSenha);
      setSucesso(true);
    } catch (error) {
      setErro(getApiErrorMessage(error, "Não deu para trocar a senha."));
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <Tela titulo="">
        <Destaque icone="checkmark-circle-outline" tom="verde" titulo="Senha alterada" texto="Agora é só entrar com a nova senha." />
        <Botao titulo="Ir para o login" onPress={() => navigation.navigate("Login")} />
      </Tela>
    );
  }

  return (
    <Tela titulo="">
      <Destaque icone="lock-closed-outline" titulo="Nova senha" texto="Mínimo de 8 caracteres." />
      <Campo label="Nova senha" icone="lock-closed-outline" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry />
      <Campo label="Repita a senha" icone="lock-closed-outline" value={confirmar} onChangeText={setConfirmar} secureTextEntry />
      {erro ? <Aviso tipo="erro" texto={erro} /> : null}
      <Botao titulo="Salvar senha" carregando={loading} onPress={enviar} />
    </Tela>
  );
}
