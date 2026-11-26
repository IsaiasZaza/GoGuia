import { Ionicons } from "@expo/vector-icons";
import { useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tela } from "../components/Tela";
import { Avatar, BotaoIcone, Campo, Carregando, Txt, Vazio } from "../components/ui";
import { hora } from "../format";
import type { RootStackParamList } from "../navigation/types";
import { enviarMensagem, listarConversas, listarMensagens, type Conversa } from "../services/dominio";
import { colors, fonts, radius, shadow } from "../theme";

export function ChatScreen() {
  const route = useRoute<RouteProp<RootStackParamList, "Chat">>();
  const [busca, setBusca] = useState("");
  const [conversas, setConversas] = useState<Conversa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ativa, setAtiva] = useState(route.params?.id || "");
  const [mostrarLista, setMostrarLista] = useState(!route.params?.id);
  const [mensagens, setMensagens] = useState<{ id: string; texto: string; hora: string; minha: boolean }[]>([]);
  const [texto, setTexto] = useState("");
  const lista = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    listarConversas()
      .then((data) => {
        setConversas(data.items);
        setAtiva((atual) => atual || data.items[0]?.id || "");
      })
      .catch(() => setConversas([]))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!ativa) return;
    const carregar = () =>
      listarMensagens(ativa)
        .then((data) => setMensagens(data.items.map((item) => ({ id: item.id, texto: item.texto, hora: hora(item.criadoEm), minha: item.minha }))))
        .catch(() => undefined);
    carregar();
    const timer = setInterval(carregar, 5000);
    return () => clearInterval(timer);
  }, [ativa]);

  useEffect(() => {
    const timer = setTimeout(() => lista.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(timer);
  }, [mensagens, mostrarLista]);

  const conversa = conversas.find((item) => item.id === ativa);
  const termo = busca.toLowerCase();
  const filtradas = conversas.filter((item) => item.roteiro.titulo.toLowerCase().includes(termo) || item.outroUsuario.nomeCompleto.toLowerCase().includes(termo));

  const enviar = () => {
    if (!texto.trim() || !ativa) return;
    const atual = texto;
    setTexto("");
    enviarMensagem(ativa, atual)
      .then((item) => {
        setMensagens((prev) => [...prev, { id: item.id, texto: item.texto, hora: hora(item.criadoEm), minha: true }]);
        setConversas((prev) => prev.map((chat) => (chat.id === ativa ? { ...chat, ultimaMensagem: { texto: item.texto, criadoEm: item.criadoEm, minha: true } } : chat)));
      })
      .catch(() => setTexto(atual));
  };

  if (mostrarLista || !conversa) {
    return (
      <Tela abas>
        <Txt v="h1">Mensagens</Txt>
        {conversas.length > 3 ? <Campo icone="search" value={busca} onChangeText={setBusca} placeholder="Buscar conversa" /> : null}
        {carregando ? <Carregando /> : null}
        {filtradas.map((chat) => (
          <Pressable
            key={chat.id}
            onPress={() => {
              setAtiva(chat.id);
              setMostrarLista(false);
            }}
            style={({ pressed }) => [styles.conversa, pressed && { opacity: 0.9 }]}
          >
            <View>
              <Avatar nome={chat.outroUsuario.nomeCompleto} uri={chat.outroUsuario.fotoUrl} tamanho={50} />
              {chat.outroUsuario.online ? <View style={styles.online} /> : null}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Txt v="h3" numberOfLines={1} style={{ flex: 1 }}>{chat.outroUsuario.nomeCompleto}</Txt>
                {chat.ultimaMensagem ? <Txt v="mini">{hora(chat.ultimaMensagem.criadoEm)}</Txt> : null}
              </View>
              <Txt v="mini" cor={colors.orangeDark} numberOfLines={1}>{chat.roteiro.titulo}</Txt>
              <Txt v="pequeno" numberOfLines={1}>
                {chat.ultimaMensagem ? `${chat.ultimaMensagem.minha ? "Você: " : ""}${chat.ultimaMensagem.texto}` : "Diga olá"}
              </Txt>
            </View>
          </Pressable>
        ))}
        {!carregando && filtradas.length === 0 ? (
          <Vazio icone="chatbubbles-outline" titulo="Nenhuma conversa" texto="Depois de reservar, o chat com o guia aparece aqui." />
        ) : null}
      </Tela>
    );
  }

  return (
    <Tela semCabecalho scroll={false}>
      <View style={styles.topo}>
        <BotaoIcone icone="chevron-back" rotulo="Voltar para conversas" onPress={() => setMostrarLista(true)} />
        <Avatar nome={conversa.outroUsuario.nomeCompleto} uri={conversa.outroUsuario.fotoUrl} tamanho={40} />
        <View style={{ flex: 1 }}>
          <Txt v="h3" numberOfLines={1}>{conversa.outroUsuario.nomeCompleto}</Txt>
          <Txt v="mini" cor={conversa.outroUsuario.online ? colors.green : colors.muted} numberOfLines={1}>
            {conversa.outroUsuario.online ? "Online" : "Offline"} · {conversa.roteiro.titulo}
          </Txt>
        </View>
      </View>
      <FlatList
        ref={lista}
        data={mensagens}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 6, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center" }}>
            <Vazio icone="hand-left-outline" titulo="Comece a conversa" texto="Combine o ponto de encontro e tire dúvidas." />
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.bolha, item.minha ? styles.minha : styles.dele]}>
            <Txt v="corpo" cor={item.minha ? colors.white : colors.text}>{item.texto}</Txt>
            <Txt v="mini" cor={item.minha ? "rgba(255,255,255,0.75)" : colors.faint} style={{ alignSelf: "flex-end", marginTop: 2 }}>{item.hora}</Txt>
          </View>
        )}
      />
      <View style={[styles.compor, { paddingBottom: 12 + insets.bottom }]}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Mensagem"
          placeholderTextColor={colors.faint}
          selectionColor={colors.orange}
          multiline
          style={styles.input}
        />
        <Pressable onPress={enviar} disabled={!texto.trim()} accessibilityLabel="Enviar" style={[styles.enviar, !texto.trim() && { opacity: 0.4 }]}>
          <Ionicons name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  conversa: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, ...shadow },
  online: { position: "absolute", right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.green, borderWidth: 2, borderColor: colors.white },
  topo: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.bg },
  bolha: { maxWidth: "80%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  minha: { alignSelf: "flex-end", backgroundColor: colors.orange, borderBottomRightRadius: 6 },
  dele: { alignSelf: "flex-start", backgroundColor: colors.white, borderBottomLeftRadius: 6 },
  compor: { flexDirection: "row", alignItems: "flex-end", gap: 10, padding: 12, paddingBottom: 16, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line },
  input: { flex: 1, maxHeight: 120, minHeight: 44, backgroundColor: colors.bg, borderRadius: 22, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  enviar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
});
