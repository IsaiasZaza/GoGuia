import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { dataHoraCurta } from "../format";
import { abrirHref } from "../navigation/href";
import { isLoggedIn } from "../services/auth";
import { listarNotificacoes, marcarNotificacaoLida, type Notificacao } from "../services/dominio";
import { colors, fonts } from "../theme";
import { useAuth } from "./AuthContext";
import { BotaoIcone, Folha, Txt, Vazio, type Icone } from "./ui";

const ICONE_AVISO: Record<Notificacao["tipo"], Icone> = {
  PAGAMENTO_PAGO: "card-outline",
  RESERVA_CONFIRMADA: "checkmark-circle-outline",
  RESERVA_RECUSADA: "close-circle-outline",
  RESERVA_CANCELADA: "remove-circle-outline",
  MENSAGEM: "chatbubble-ellipses-outline",
};

export function Logo({ tamanho = 24 }: { tamanho?: number }) {
  return (
    <Text style={{ fontFamily: fonts.extrabold, fontSize: tamanho, letterSpacing: -0.6 }}>
      <Text style={{ color: colors.orange }}>Go</Text>
      <Text style={{ color: colors.navy }}>Guia</Text>
    </Text>
  );
}

export function AppHeader() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [avisos, setAvisos] = useState(false);
  const [items, setItems] = useState<Notificacao[]>([]);

  useEffect(() => {
    if (!user) return;
    const carregar = () => {
      if (!isLoggedIn()) return;
      listarNotificacoes()
        .then((data) => setItems(data.items))
        .catch(() => undefined);
    };
    carregar();
    const timer = setInterval(carregar, 15000);
    return () => clearInterval(timer);
  }, [user]);

  const naoLidas = items.filter((item) => !item.lida).length;

  const abrirAviso = (item: Notificacao) => {
    if (!item.lida) {
      marcarNotificacaoLida(item.id).catch(() => undefined);
      setItems((atual) => atual.map((notif) => (notif.id === item.id ? { ...notif, lida: true } : notif)));
    }
    setAvisos(false);
    if (item.href) abrirHref(navigation, item.href);
  };

  return (
    <View style={styles.barra}>
      <Pressable onPress={() => navigation.navigate("Home")} accessibilityLabel="Ir para o início">
        <Logo />
      </Pressable>
      {user ? (
        <View>
          <BotaoIcone icone="notifications-outline" rotulo="Avisos" onPress={() => setAvisos(true)} />
          {naoLidas > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeTxt}>{naoLidas}</Text>
            </View>
          ) : null}
        </View>
      ) : (
        <Pressable onPress={() => navigation.navigate("Login")} style={styles.entrar}>
          <Ionicons name="log-in-outline" size={16} color={colors.white} />
          <Text style={styles.entrarTxt}>Entrar</Text>
        </Pressable>
      )}

      <Folha visivel={avisos} aoFechar={() => setAvisos(false)} titulo="Avisos">
        {items.length === 0 ? <Vazio icone="notifications-off-outline" titulo="Nada por aqui" texto="Seus avisos aparecem aqui." /> : null}
        {items.map((item) => (
          <Pressable key={item.id} onPress={() => abrirAviso(item)} style={[styles.aviso, !item.lida && styles.avisoNovo]}>
            <View style={[styles.avisoIcone, !item.lida && { backgroundColor: colors.orange }]}>
              <Ionicons name={ICONE_AVISO[item.tipo] ?? "notifications-outline"} size={18} color={item.lida ? colors.navy : colors.white} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="forte">{item.titulo}</Txt>
              <Txt v="pequeno">{item.texto}</Txt>
              <Txt v="mini" style={{ marginTop: 2 }}>{dataHoraCurta(item.criadoEm)}</Txt>
            </View>
          </Pressable>
        ))}
      </Folha>
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    position: "absolute",
    right: -2,
    top: -2,
    backgroundColor: colors.orange,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  badgeTxt: { color: colors.white, fontSize: 10, fontFamily: fonts.bold },
  entrar: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.navy, borderRadius: 999, paddingHorizontal: 16, height: 38 },
  entrarTxt: { color: colors.white, fontFamily: fonts.bold, fontSize: 14 },
  aviso: { flexDirection: "row", gap: 12, padding: 14, borderRadius: 16, backgroundColor: colors.white },
  avisoNovo: { backgroundColor: colors.orangeSoft },
  avisoIcone: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.navySoft, alignItems: "center", justifyContent: "center" },
});
