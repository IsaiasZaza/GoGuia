import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { Destaque } from "../components/Destaque";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo } from "../components/ui";
import { esqueciSenha, getApiErrorMessage } from "../services/auth";

export function EsqueciSenhaScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const enviar = async () => {
    setErro(null);
    if (!email.trim()) {
      setErro("Informe seu e-mail.");
      return;
    }
    setLoading(true);
    try {
      await esqueciSenha(email.trim());
      setEnviado(true);
    } catch (error) {
      setErro(getApiErrorMessage(error, "Não deu para enviar o e-mail."));
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <Tela titulo="">
        <Destaque icone="mail-open-outline" tom="verde" titulo="Confira seu e-mail" texto={`Se ${email.trim()} tiver conta, você recebe um link para criar uma nova senha.`} />
        <Botao titulo="Voltar ao login" onPress={() => navigation.navigate("Login")} />
      </Tela>
    );
  }

  return (
    <Tela titulo="">
      <Destaque icone="key-outline" titulo="Esqueceu a senha?" texto="Mandamos um link para você criar outra." />
      <Campo label="E-mail" icone="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="voce@email.com" />
      {erro ? <Aviso tipo="erro" texto={erro} /> : null}
      <Botao titulo="Enviar link" icone="send-outline" carregando={loading} onPress={enviar} />
    </Tela>
  );
}
