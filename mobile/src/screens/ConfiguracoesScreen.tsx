import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useAuth } from "../components/AuthContext";
import { Tela } from "../components/Tela";
import { Aviso, Avatar, Botao, Campo, Cartao, Segmento, Txt } from "../components/ui";
import { getApiErrorMessage } from "../services/auth";
import { atualizarPerfil, atualizarPerfilGuia, enviarFotoPerfilGuia, obterPerfil, obterPerfilGuia, trocarSenha } from "../services/dominio";
import { colors } from "../theme";

type Aba = "dados" | "senha" | "guia";

export function ConfiguracoesScreen() {
  const { user } = useAuth();
  const [aba, setAba] = useState<Aba>("dados");
  const [primeiroNome, setPrimeiroNome] = useState("");
  const [ultimoNome, setUltimoNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [cep, setCep] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [bio, setBio] = useState("");
  const [idiomas, setIdiomas] = useState("");
  const [cidadeGuia, setCidadeGuia] = useState("");
  const [estadoGuia, setEstadoGuia] = useState("");
  const [fotoGuia, setFotoGuia] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const ehGuia = user?.tipo === "GUIA";

  useEffect(() => {
    obterPerfil()
      .then((perfil) => {
        const [primeiro, ...resto] = perfil.nomeCompleto.split(" ");
        setPrimeiroNome(primeiro || "");
        setUltimoNome(resto.join(" "));
        setEmail(perfil.email);
        setTelefone(perfil.telefone || "");
        setEndereco(perfil.endereco || "");
        setCidade(perfil.cidade || "");
        setEstado(perfil.estado || "");
        setCep(perfil.cep || "");
      })
      .catch(() => undefined);
    if (user?.tipo === "GUIA") {
      obterPerfilGuia()
        .then((perfil) => {
          setBio(perfil.bio || "");
          setIdiomas(perfil.idiomas.join(", "));
          setCidadeGuia(perfil.cidade || "");
          setEstadoGuia(perfil.estado || "");
          setFotoGuia(perfil.fotoUrl);
        })
        .catch((error) => setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para carregar o perfil público.") }));
    }
  }, [user?.tipo]);

  useEffect(() => {
    if (mensagem?.tipo !== "sucesso") return;
    const timer = setTimeout(() => setMensagem(null), 3000);
    return () => clearTimeout(timer);
  }, [mensagem]);

  const salvarDados = async () => {
    setSalvando(true);
    setMensagem(null);
    try {
      await atualizarPerfil({ nomeCompleto: `${primeiroNome} ${ultimoNome}`.trim(), email, telefone, endereco, cidade, estado, cep });
      setMensagem({ tipo: "sucesso", texto: "Dados salvos" });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para salvar.") });
    } finally {
      setSalvando(false);
    }
  };

  const salvarSenha = async () => {
    if (!senhaAtual || !novaSenha) {
      setMensagem({ tipo: "erro", texto: "Preencha as duas senhas." });
      return;
    }
    setSalvando(true);
    try {
      await trocarSenha(senhaAtual, novaSenha);
      setSenhaAtual("");
      setNovaSenha("");
      setMensagem({ tipo: "sucesso", texto: "Senha atualizada" });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para trocar a senha.") });
    } finally {
      setSalvando(false);
    }
  };

  const salvarGuia = async () => {
    setSalvando(true);
    try {
      await atualizarPerfilGuia({
        bio,
        idiomas: idiomas.split(",").map((item) => item.trim()).filter(Boolean),
        cidade: cidadeGuia,
        estado: estadoGuia,
      });
      setMensagem({ tipo: "sucesso", texto: "Perfil público atualizado" });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para salvar o perfil.") });
    } finally {
      setSalvando(false);
    }
  };

  const enviarFoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (resultado.canceled) return;
    const asset = resultado.assets[0];
    try {
      await enviarFotoPerfilGuia({ uri: asset.uri, name: asset.fileName || "foto.jpg", type: asset.mimeType || "image/jpeg" });
      setFotoGuia(asset.uri);
      setMensagem({ tipo: "sucesso", texto: "Foto atualizada" });
    } catch (error) {
      setMensagem({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para enviar a foto.") });
    }
  };

  const opcoes: { id: Aba; label: string }[] = [
    { id: "dados", label: "Dados" },
    { id: "senha", label: "Senha" },
    ...(ehGuia ? [{ id: "guia" as Aba, label: "Perfil público" }] : []),
  ];

  return (
    <Tela titulo="Configurações">
      <Segmento valor={aba} onChange={(v) => { setAba(v); setMensagem(null); }} opcoes={opcoes} />
      {mensagem ? <Aviso tipo={mensagem.tipo} texto={mensagem.texto} /> : null}

      {aba === "dados" ? (
        <>
          <Cartao style={{ gap: 14 }}>
            <Txt v="h3">Pessoal</Txt>
            <View style={styles.linha}>
              <View style={{ flex: 1 }}><Campo label="Nome" value={primeiroNome} onChangeText={setPrimeiroNome} /></View>
              <View style={{ flex: 1 }}><Campo label="Sobrenome" value={ultimoNome} onChangeText={setUltimoNome} /></View>
            </View>
            <Campo label="E-mail" icone="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <Campo label="Telefone" icone="call-outline" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
          </Cartao>
          <Cartao style={{ gap: 14 }}>
            <Txt v="h3">Endereço</Txt>
            <Campo label="Rua e número" value={endereco} onChangeText={setEndereco} />
            <View style={styles.linha}>
              <View style={{ flex: 2 }}><Campo label="Cidade" value={cidade} onChangeText={setCidade} /></View>
              <View style={{ flex: 1 }}><Campo label="UF" value={estado} onChangeText={(v) => setEstado(v.toUpperCase())} maxLength={2} autoCapitalize="characters" /></View>
            </View>
            <Campo label="CEP" value={cep} onChangeText={setCep} keyboardType="number-pad" />
          </Cartao>
          <Botao titulo="Salvar dados" carregando={salvando} onPress={salvarDados} />
        </>
      ) : null}

      {aba === "senha" ? (
        <>
          <Cartao style={{ gap: 14 }}>
            <Campo label="Senha atual" icone="lock-closed-outline" value={senhaAtual} onChangeText={setSenhaAtual} secureTextEntry />
            <Campo label="Nova senha" icone="key-outline" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry dica="Mínimo de 8 caracteres." />
          </Cartao>
          <Botao titulo="Atualizar senha" carregando={salvando} onPress={salvarSenha} />
        </>
      ) : null}

      {aba === "guia" ? (
        <>
          <Cartao style={{ alignItems: "center", gap: 10 }}>
            <Pressable onPress={enviarFoto} accessibilityLabel="Trocar foto">
              {fotoGuia ? <Image source={{ uri: fotoGuia }} style={styles.foto} /> : <Avatar nome={user?.nomeCompleto} tamanho={88} />}
              <View style={styles.camera}><Ionicons name="camera" size={15} color={colors.white} /></View>
            </Pressable>
            <Txt v="rotulo" cor={colors.orange} onPress={enviarFoto}>Trocar foto</Txt>
          </Cartao>
          <Cartao style={{ gap: 14 }}>
            <Campo label="Sobre você" value={bio} onChangeText={setBio} multiline placeholder="Conte sua história como guia" />
            <Campo label="Idiomas" icone="language-outline" value={idiomas} onChangeText={setIdiomas} dica="Separe por vírgula: português, inglês" />
            <View style={styles.linha}>
              <View style={{ flex: 2 }}><Campo label="Cidade" value={cidadeGuia} onChangeText={setCidadeGuia} /></View>
              <View style={{ flex: 1 }}><Campo label="UF" value={estadoGuia} onChangeText={(v) => setEstadoGuia(v.toUpperCase())} maxLength={2} autoCapitalize="characters" /></View>
            </View>
          </Cartao>
          <Botao titulo="Salvar perfil público" carregando={salvando} onPress={salvarGuia} />
        </>
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", gap: 10 },
  foto: { width: 88, height: 88, borderRadius: 44 },
  camera: { position: "absolute", right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: colors.white },
});
