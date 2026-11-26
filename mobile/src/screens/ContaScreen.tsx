import { CommonActions, useNavigation } from "@react-navigation/native";
import { StyleSheet, View } from "react-native";
import { useAuth } from "../components/AuthContext";
import { Logo } from "../components/AppHeader";
import { Tela } from "../components/Tela";
import { Avatar, Botao, Cartao, ItemLista, Selo, Txt, type Icone } from "../components/ui";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

type Atalho = { icone: Icone; titulo: string; subtitulo?: string; rota: keyof RootStackParamList };

const TURISTA: Atalho[] = [
  { icone: "heart-outline", titulo: "Favoritos", subtitulo: "Passeios salvos", rota: "Favoritos" },
  { icone: "wallet-outline", titulo: "Carteira", subtitulo: "Cashback e pagamentos", rota: "Carteira" },
];

const GUIA: Atalho[] = [
  { icone: "time-outline", titulo: "Histórico", subtitulo: "Passeios já realizados", rota: "Historico" },
  { icone: "compass-outline", titulo: "Ver catálogo", subtitulo: "Como os turistas veem", rota: "Roteiros" },
];

const ADMIN: Atalho[] = [{ icone: "home-outline", titulo: "Ver o app", subtitulo: "Tela inicial do turista", rota: "Home" }];

const TIPO = { TURISTA: "Turista", GUIA: "Guia", ADMIN: "Admin" } as const;

export function ContaScreen() {
  const navigation = useNavigation();
  const { user, sair } = useAuth();

  if (!user) {
    return (
      <Tela abas>
        <View style={{ alignItems: "center", gap: 10, paddingTop: 40 }}>
          <Logo tamanho={34} />
          <Txt v="h2" style={{ textAlign: "center" }}>Entre para ver sua conta</Txt>
          <Txt v="pequeno" style={{ textAlign: "center", maxWidth: 280 }}>Reservas, favoritos e mensagens ficam salvos no seu perfil.</Txt>
        </View>
        <View style={{ gap: 10, marginTop: 16 }}>
          <Botao titulo="Entrar" icone="log-in-outline" onPress={() => navigation.navigate("Login")} />
          <Botao titulo="Criar conta" variante="outline" onPress={() => navigation.navigate("Login", { tab: "cadastro" })} />
        </View>
      </Tela>
    );
  }

  const atalhos = user.tipo === "ADMIN" ? ADMIN : user.tipo === "GUIA" ? GUIA : TURISTA;

  return (
    <Tela abas>
      <View style={styles.perfil}>
        <Avatar nome={user.nomeCompleto} uri={user.fotoUrl} tamanho={64} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt v="h2" numberOfLines={1}>{user.nomeCompleto}</Txt>
          <Txt v="pequeno" numberOfLines={1}>{user.email}</Txt>
          <Selo tom="laranja" texto={TIPO[user.tipo]} />
        </View>
      </View>

      <Cartao style={{ padding: 0, overflow: "hidden" }}>
        {atalhos.map((a) => (
          <ItemLista key={a.rota} icone={a.icone} titulo={a.titulo} subtitulo={a.subtitulo} onPress={() => navigation.navigate(a.rota as never)} />
        ))}
        <ItemLista icone="settings-outline" titulo="Configurações" subtitulo="Dados, senha e perfil" onPress={() => navigation.navigate("Configuracoes")} ultimo />
      </Cartao>

      <Cartao style={{ padding: 0, overflow: "hidden" }}>
        <ItemLista
          icone="log-out-outline"
          titulo="Sair"
          perigo
          ultimo
          onPress={async () => {
            await sair();
            navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: "Home" }] }));
          }}
        />
      </Cartao>
      <Txt v="mini" style={{ textAlign: "center", color: colors.faint }}>GoGuia · modo demonstração</Txt>
    </Tela>
  );
}

const styles = StyleSheet.create({
  perfil: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 8 },
});
