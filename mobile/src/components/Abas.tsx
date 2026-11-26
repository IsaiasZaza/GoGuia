import { Ionicons } from "@expo/vector-icons";
import { CommonActions, useNavigation, useRoute } from "@react-navigation/native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { RootStackParamList } from "../navigation/types";
import { isLoggedIn } from "../services/auth";
import { colors, fonts } from "../theme";
import { useAuth } from "./AuthContext";

type Aba = {
  rota: keyof RootStackParamList;
  label: string;
  icone: keyof typeof Ionicons.glyphMap;
  iconeAtivo: keyof typeof Ionicons.glyphMap;
  motivo?: string;
};

const TURISTA: Aba[] = [
  { rota: "Home", label: "Início", icone: "home-outline", iconeAtivo: "home" },
  { rota: "Roteiros", label: "Explorar", icone: "compass-outline", iconeAtivo: "compass" },
  { rota: "Agendamentos", label: "Reservas", icone: "calendar-outline", iconeAtivo: "calendar", motivo: "Entre para ver suas reservas." },
  { rota: "Chat", label: "Mensagens", icone: "chatbubbles-outline", iconeAtivo: "chatbubbles", motivo: "Entre para conversar com os guias." },
  { rota: "Conta", label: "Conta", icone: "person-outline", iconeAtivo: "person" },
];

const GUIA: Aba[] = [
  { rota: "MeusRoteiros", label: "Roteiros", icone: "map-outline", iconeAtivo: "map" },
  { rota: "GestaoAgendamentos", label: "Reservas", icone: "calendar-outline", iconeAtivo: "calendar" },
  { rota: "Chat", label: "Mensagens", icone: "chatbubbles-outline", iconeAtivo: "chatbubbles" },
  { rota: "CarteiraGuia", label: "Carteira", icone: "wallet-outline", iconeAtivo: "wallet" },
  { rota: "Conta", label: "Conta", icone: "person-outline", iconeAtivo: "person" },
];

const ADMIN: Aba[] = [
  { rota: "Admin", label: "Painel", icone: "grid-outline", iconeAtivo: "grid" },
  { rota: "Roteiros", label: "Catálogo", icone: "compass-outline", iconeAtivo: "compass" },
  { rota: "Conta", label: "Conta", icone: "person-outline", iconeAtivo: "person" },
];

export function BarraAbas() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const abas = user?.tipo === "ADMIN" ? ADMIN : user?.tipo === "GUIA" ? GUIA : TURISTA;

  const abrir = (aba: Aba) => {
    if (aba.rota === route.name) return;
    if (aba.motivo && !isLoggedIn()) {
      navigation.navigate("Login", { motivo: aba.motivo });
      return;
    }
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: aba.rota }] }));
  };

  return (
    <View style={[styles.barra, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {abas.map((aba) => {
        const ativa = aba.rota === route.name;
        return (
          <Pressable
            key={aba.rota}
            onPress={() => abrir(aba)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={aba.label}
            style={styles.item}
          >
            <View style={[styles.pilula, ativa && styles.pilulaAtiva]}>
              <Ionicons name={ativa ? aba.iconeAtivo : aba.icone} size={22} color={ativa ? colors.orange : colors.faint} />
            </View>
            <Text style={[styles.label, { color: ativa ? colors.text : colors.faint, fontFamily: ativa ? fonts.bold : fonts.medium }]}>{aba.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
  },
  item: { flex: 1, alignItems: "center", gap: 2 },
  pilula: { width: 52, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  pilulaAtiva: { backgroundColor: colors.orangeSoft },
  label: { fontSize: 11 },
});
