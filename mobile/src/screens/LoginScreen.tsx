import { Ionicons } from "@expo/vector-icons";
import { CommonActions, useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { Logo } from "../components/AppHeader";
import { Tela } from "../components/Tela";
import { Aviso, Botao, BotaoIcone, Campo, Chip, Segmento, Txt, type Icone } from "../components/ui";
import { rotaDeHref, telaInicial } from "../navigation/href";
import type { RootStackParamList } from "../navigation/types";
import type { ArquivoFoto } from "../services/arquivos";
import { cadastro, destinoPadrao, getApiErrorMessage, login, safeRedirect, type UserTipo } from "../services/auth";
import { storage } from "../session";
import { colors, radius, shadow } from "../theme";

const DEMO: { label: string; email: string; icone: Icone }[] = [
  { label: "Turista", email: "turista@goguia.test", icone: "person-outline" },
  { label: "Guia", email: "guia@goguia.test", icone: "flag-outline" },
  { label: "Admin", email: "admin@goguia.test", icone: "shield-outline" },
];

export function LoginScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "Login">>();
  const [tab, setTab] = useState<"login" | "cadastro">(route.params?.tab === "cadastro" ? "cadastro" : "login");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(route.params?.motivo ?? null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [emailCadastro, setEmailCadastro] = useState("");
  const [senhaCadastro, setSenhaCadastro] = useState("");
  const [tipo, setTipo] = useState<UserTipo>(route.params?.tipo === "GUIA" ? "GUIA" : "TURISTA");
  const [foto, setFoto] = useState<ArquivoFoto | null>(null);

  useEffect(() => {
    const expired = storage.getItem("expiredSessionMessage");
    if (expired) {
      setAviso(expired);
      storage.removeItem("expiredSessionMessage");
    }
  }, []);

  const irParaDestino = (tipoConta?: UserTipo) => {
    const destino = safeRedirect(route.params?.redirect) ?? destinoPadrao(tipoConta);
    const rota = rotaDeHref(destino) ?? { name: telaInicial(tipoConta) };
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: rota.name, params: rota.params }] }));
  };

  const escolherFoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setErro("Libere o acesso às fotos para escolher uma imagem.");
      return;
    }
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (resultado.canceled) return;
    const asset = resultado.assets[0];
    setFoto({ uri: asset.uri, name: asset.fileName || "foto.jpg", type: asset.mimeType || "image/jpeg" });
  };

  const handleLogin = async () => {
    setErro(null);
    if (!email.trim() || !senha) {
      setErro("Preencha e-mail e senha.");
      return;
    }
    setLoading(true);
    try {
      const data = await login(email.trim(), senha);
      if (!data.token) {
        setErro(data.message || "Não foi possível entrar.");
        return;
      }
      irParaDestino(data.user?.tipo);
    } catch (error) {
      setErro(getApiErrorMessage(error, "E-mail ou senha incorretos."));
    } finally {
      setLoading(false);
    }
  };

  const handleCadastro = async () => {
    setErro(null);
    if (!nomeCompleto.trim() || !emailCadastro.trim() || senhaCadastro.length < 8) {
      setErro("Preencha nome, e-mail e uma senha com 8+ caracteres.");
      return;
    }
    setLoading(true);
    try {
      const data = await cadastro({ nomeCompleto: nomeCompleto.trim(), email: emailCadastro.trim(), senha: senhaCadastro, tipo, foto });
      if (data.token) {
        irParaDestino(data.user?.tipo);
        return;
      }
      navigation.navigate("ConfirmacaoEmail");
    } catch (error) {
      setErro(getApiErrorMessage(error, "Não foi possível criar a conta."));
    } finally {
      setLoading(false);
    }
  };

  const trocarAba = (valor: "login" | "cadastro") => {
    setTab(valor);
    setErro(null);
  };

  return (
    <Tela semCabecalho>
      <View style={{ flexDirection: "row", justifyContent: "flex-start", marginTop: 4 }}>
        <BotaoIcone icone="close" rotulo="Fechar" onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Home"))} />
      </View>
      <View style={{ gap: 6, marginTop: 8 }}>
        <Logo tamanho={32} />
        <Txt v="h1">{tab === "login" ? "Que bom te ver de novo" : "Crie sua conta"}</Txt>
        <Txt v="pequeno">{tab === "login" ? "Entre para reservar e falar com guias." : "Leva menos de um minuto."}</Txt>
      </View>

      {erro || aviso ? <Aviso tipo={erro ? "erro" : "info"} texto={erro || aviso || ""} /> : null}

      <Segmento
        valor={tab}
        onChange={trocarAba}
        opcoes={[
          { id: "login", label: "Entrar" },
          { id: "cadastro", label: "Criar conta" },
        ]}
      />

      {tab === "login" ? (
        <View style={{ gap: 14 }}>
          <Campo label="E-mail" icone="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="voce@email.com" />
          <Campo label="Senha" icone="lock-closed-outline" value={senha} onChangeText={setSenha} secureTextEntry placeholder="Sua senha" onSubmitEditing={handleLogin} returnKeyType="go" />
          <Pressable onPress={() => navigation.navigate("EsqueciSenha")} style={{ alignSelf: "flex-end" }} hitSlop={8}>
            <Txt v="rotulo" cor={colors.orange}>Esqueci a senha</Txt>
          </Pressable>
          <Botao titulo="Entrar" carregando={loading} onPress={handleLogin} />

          <View style={styles.demo}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="flash-outline" size={16} color={colors.orangeDark} />
              <Txt v="rotulo">Acesso rápido de demonstração</Txt>
            </View>
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              {DEMO.map((d) => (
                <Chip
                  key={d.email}
                  icone={d.icone}
                  label={d.label}
                  ativo={email === d.email}
                  onPress={() => {
                    setEmail(d.email);
                    setSenha("Senha@123");
                    setErro(null);
                  }}
                />
              ))}
            </View>
          </View>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <Pressable onPress={escolherFoto} style={styles.fotoLinha}>
            <View>
              {foto ? (
                <Image source={{ uri: foto.uri }} style={styles.foto} />
              ) : (
                <View style={[styles.foto, { backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }]}>
                  <Ionicons name="person" size={30} color={colors.orange} />
                </View>
              )}
              <View style={styles.camera}><Ionicons name="camera" size={13} color={colors.white} /></View>
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="forte">{foto ? "Foto escolhida" : "Adicionar foto"}</Txt>
              <Txt v="pequeno">Opcional</Txt>
            </View>
          </Pressable>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TipoConta icone="compass-outline" titulo="Turista" texto="Quero passear" ativo={tipo === "TURISTA"} onPress={() => setTipo("TURISTA")} />
            <TipoConta icone="flag-outline" titulo="Guia" texto="Quero guiar" ativo={tipo === "GUIA"} onPress={() => setTipo("GUIA")} />
          </View>

          <Campo label="Nome completo" icone="person-outline" value={nomeCompleto} onChangeText={setNomeCompleto} placeholder="Como devemos te chamar" autoComplete="name" />
          <Campo label="E-mail" icone="mail-outline" value={emailCadastro} onChangeText={setEmailCadastro} autoCapitalize="none" keyboardType="email-address" placeholder="voce@email.com" />
          <Campo label="Senha" icone="lock-closed-outline" value={senhaCadastro} onChangeText={setSenhaCadastro} secureTextEntry placeholder="Mínimo 8 caracteres" />
          {tipo === "GUIA" ? <Txt v="pequeno">Contas de guia passam por aprovação antes de publicar passeios.</Txt> : null}
          <Botao titulo="Criar conta" carregando={loading} onPress={handleCadastro} />
          <Txt v="mini" style={{ textAlign: "center" }}>Ao continuar, você aceita os termos de uso e a política de privacidade.</Txt>
        </View>
      )}
    </Tela>
  );
}

function TipoConta({ icone, titulo, texto, ativo, onPress }: { icone: Icone; titulo: string; texto: string; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityState={{ selected: ativo }} style={[styles.tipo, ativo && { borderColor: colors.orange }]}>
      <Ionicons name={icone} size={22} color={ativo ? colors.orange : colors.navy} />
      <Txt v="h3">{titulo}</Txt>
      <Txt v="mini">{texto}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  demo: { backgroundColor: colors.orangeSoft, borderRadius: radius.lg, padding: 14, gap: 10, marginTop: 8 },
  fotoLinha: { flexDirection: "row", alignItems: "center", gap: 14 },
  foto: { width: 64, height: 64, borderRadius: 32 },
  camera: { position: "absolute", right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.bg },
  tipo: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, gap: 4, borderWidth: 2, borderColor: "transparent", ...shadow },
});
