import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useAuth } from "../components/AuthContext";
import { CATEGORIA, CartaoRoteiro } from "../components/CartaoRoteiro";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Carregando, Chip, Chips, Secao, Txt, Vazio } from "../components/ui";
import { useRequireLogin } from "../hooks/useRequireLogin";
import {
  desfavoritar,
  favoritar,
  listarFavoritos,
  listarLocalizacoes,
  listarRoteiros,
  type CategoriaRoteiro,
  type RoteiroListaItem,
} from "../services/dominio";
import { colors, fonts, radius, shadow } from "../theme";

type Filtro = "todos" | CategoriaRoteiro;

export function HomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const exigirLogin = useRequireLogin();
  const [destaques, setDestaques] = useState<RoteiroListaItem[]>([]);
  const [todos, setTodos] = useState<RoteiroListaItem[]>([]);
  const [locais, setLocais] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<Filtro>("todos");
  const [favoritos, setFavoritos] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ tipo: "sucesso" | "info" | "erro"; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [dest, lista, locaisRes] = await Promise.all([
        listarRoteiros({ destaque: true }).catch(() => ({ items: [] as RoteiroListaItem[] })),
        listarRoteiros({}),
        listarLocalizacoes().catch(() => ({ items: [] as string[], detalhes: [] })),
      ]);
      setDestaques(dest.items);
      setTodos(lista.items);
      setLocais(locaisRes.items);
    } catch {
      setErro("Não deu para carregar os passeios.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (!user || user.tipo !== "TURISTA") return;
    listarFavoritos()
      .then((res) => {
        const mapa: Record<string, boolean> = {};
        res.items.forEach((fav) => {
          mapa[fav.roteiroId] = true;
        });
        setFavoritos(mapa);
      })
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 3000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const filtrados = useMemo(
    () => todos.filter((item) => categoria === "todos" || item.categoria === categoria).slice(0, 6),
    [todos, categoria]
  );

  const buscar = (override?: { q?: string; local?: string; categoria?: string }) => {
    navigation.navigate("Roteiros", {
      q: (override?.q ?? busca).trim() || undefined,
      local: override?.local,
      categoria: override?.categoria,
    });
  };

  const alternarFavorito = async (id: string) => {
    const resultado = exigirLogin({ motivo: "Entre para salvar seus passeios favoritos.", tipos: ["TURISTA"], voltarPara: "/home" });
    if (resultado === "tipo-invalido") {
      setFeedback({ tipo: "info", texto: "Favoritos são só para contas de turista." });
      return;
    }
    if (resultado !== "ok") return;
    const proximo = !favoritos[id];
    setFavoritos((atual) => ({ ...atual, [id]: proximo }));
    try {
      if (proximo) {
        await favoritar(id);
        setFeedback({ tipo: "sucesso", texto: "Salvo nos favoritos" });
      } else {
        await desfavoritar(id);
      }
    } catch {
      setFavoritos((atual) => ({ ...atual, [id]: !proximo }));
      setFeedback({ tipo: "erro", texto: "Não deu para salvar. Tente de novo." });
    }
  };

  const primeiroNome = user?.nomeCompleto?.split(" ")[0];

  return (
    <Tela abas>
      <View style={{ gap: 4, marginTop: 4 }}>
        <Txt v="pequeno">{primeiroNome ? `Olá, ${primeiroNome}` : "Bem-vindo ao GoGuia"}</Txt>
        <Txt v="display">{primeiroNome ? "Para onde vamos hoje?" : "Passeios com quem conhece o lugar"}</Txt>
      </View>

      <View style={styles.busca}>
        <Ionicons name="search" size={20} color={colors.faint} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          onSubmitEditing={() => buscar()}
          returnKeyType="search"
          placeholder="Passeio, cidade ou guia"
          placeholderTextColor={colors.faint}
          selectionColor={colors.orange}
          style={styles.buscaInput}
        />
        <Pressable onPress={() => buscar()} style={styles.buscaBotao} accessibilityLabel="Buscar">
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
      </View>

      {locais.length ? (
        <Chips>
          {locais.slice(0, 8).map((local) => (
            <Chip key={local} icone="location-outline" label={local} onPress={() => buscar({ local })} />
          ))}
        </Chips>
      ) : null}

      <View style={{ flexDirection: "row", gap: 10 }}>
        {(Object.keys(CATEGORIA) as CategoriaRoteiro[]).map((id) => (
          <Pressable key={id} onPress={() => buscar({ categoria: id })} style={({ pressed }) => [styles.categoria, pressed && { opacity: 0.85 }]}>
            <View style={styles.categoriaIcone}>
              <Ionicons name={CATEGORIA[id].icone} size={22} color={colors.orange} />
            </View>
            <Txt v="rotulo">{CATEGORIA[id].label}</Txt>
          </Pressable>
        ))}
      </View>

      {feedback ? <Aviso tipo={feedback.tipo} texto={feedback.texto} /> : null}
      {erro ? (
        <View style={{ gap: 10 }}>
          <Aviso tipo="erro" texto={erro} />
          <Botao titulo="Tentar de novo" icone="refresh" variante="outline" onPress={carregar} />
        </View>
      ) : null}

      {destaques.length ? (
        <Secao titulo="Em destaque">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 8 }}>
            {destaques.map((item) => (
              <CartaoRoteiro
                key={item.id}
                compacto
                roteiro={item}
                favorito={favoritos[item.id]}
                aoFavoritar={() => alternarFavorito(item.id)}
                onPress={() => navigation.navigate("DetalheRoteiro", { id: item.id })}
              />
            ))}
          </ScrollView>
        </Secao>
      ) : null}

      {!user ? (
        <View style={styles.promo}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt v="h3" cor={colors.white}>10% off no primeiro passeio</Txt>
            <Txt v="pequeno" cor="rgba(255,255,255,0.8)">Cupom BEMVINDO10 ao criar sua conta.</Txt>
          </View>
          <Botao titulo="Criar conta" pequeno onPress={() => navigation.navigate("Login", { tab: "cadastro" })} />
        </View>
      ) : user.tipo === "GUIA" ? (
        <Botao titulo="Abrir painel do guia" icone="briefcase-outline" variante="navy" onPress={() => navigation.navigate("MeusRoteiros")} />
      ) : user.tipo === "ADMIN" ? (
        <Botao titulo="Abrir painel admin" icone="grid-outline" variante="navy" onPress={() => navigation.navigate("Admin")} />
      ) : null}

      <Secao titulo="Para você" acao={{ label: "Ver todos", onPress: () => navigation.navigate("Roteiros") }}>
        <Chips>
          <Chip label="Todos" ativo={categoria === "todos"} onPress={() => setCategoria("todos")} />
          {(Object.keys(CATEGORIA) as CategoriaRoteiro[]).map((id) => (
            <Chip key={id} icone={CATEGORIA[id].icone} label={CATEGORIA[id].label} ativo={categoria === id} onPress={() => setCategoria(id)} />
          ))}
        </Chips>
        {carregando ? <Carregando /> : null}
        {!carregando && !erro && filtrados.length === 0 ? (
          <Vazio titulo="Nada por aqui ainda" texto="Tente outra categoria." />
        ) : null}
        {filtrados.map((passeio) => (
          <CartaoRoteiro
            key={passeio.id}
            roteiro={passeio}
            favorito={favoritos[passeio.id]}
            aoFavoritar={() => alternarFavorito(passeio.id)}
            onPress={() => navigation.navigate("DetalheRoteiro", { id: passeio.id })}
          />
        ))}
      </Secao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  busca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingLeft: 18,
    paddingRight: 6,
    height: 56,
    ...shadow,
  },
  buscaInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  buscaBotao: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  categoria: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 14, alignItems: "center", gap: 8, ...shadow },
  categoriaIcone: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" },
  promo: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.navy, borderRadius: radius.lg, padding: 18 },
});
