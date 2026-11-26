import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useAuth } from "../components/AuthContext";
import { CATEGORIA, CartaoRoteiro } from "../components/CartaoRoteiro";
import { Tela } from "../components/Tela";
import { Campo, Carregando, Chip, Chips, Txt, Vazio } from "../components/ui";
import { useRequireLogin } from "../hooks/useRequireLogin";
import type { RootStackParamList } from "../navigation/types";
import { desfavoritar, favoritar, listarFavoritos, listarRoteiros, type CategoriaRoteiro, type RoteiroListaItem } from "../services/dominio";
import { colors } from "../theme";

type Filtro = "todos" | CategoriaRoteiro;

function categoriaInicial(valor?: string): Filtro {
  const limpo = valor?.trim().toLowerCase();
  return limpo === "lazer" || limpo === "cultural" || limpo === "rural" ? limpo : "todos";
}

export function RoteirosScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "Roteiros">>();
  const { user } = useAuth();
  const exigirLogin = useRequireLogin();
  const [categoria, setCategoria] = useState<Filtro>(categoriaInicial(route.params?.categoria));
  const [busca, setBusca] = useState(route.params?.q || "");
  const [local, setLocal] = useState(route.params?.local || "");
  const [tours, setTours] = useState<RoteiroListaItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [favoritos, setFavoritos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setCarregando(true);
      listarRoteiros({ q: busca, local, categoria: categoria === "todos" ? undefined : categoria })
        .then((data) => setTours(data.items))
        .catch(() => setTours([]))
        .finally(() => setCarregando(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [categoria, busca, local]);

  useEffect(() => {
    if (user?.tipo !== "TURISTA") return;
    listarFavoritos()
      .then((res) => setFavoritos(Object.fromEntries(res.items.map((fav) => [fav.roteiroId, true]))))
      .catch(() => undefined);
  }, [user]);

  const alternarFavorito = (id: string) => {
    if (exigirLogin({ motivo: "Entre para salvar seus passeios favoritos.", tipos: ["TURISTA"], voltarPara: "/roteiros" }) !== "ok") return;
    const proximo = !favoritos[id];
    setFavoritos((atual) => ({ ...atual, [id]: proximo }));
    const acao = proximo ? favoritar(id) : desfavoritar(id);
    acao.catch(() => setFavoritos((atual) => ({ ...atual, [id]: !proximo })));
  };

  const temFiltro = Boolean(busca || local || categoria !== "todos");

  return (
    <Tela abas>
      <Txt v="h1">Explorar</Txt>
      <Campo icone="search" value={busca} onChangeText={setBusca} placeholder="Passeio, destino ou guia" returnKeyType="search" />
      <Campo icone="location-outline" value={local} onChangeText={setLocal} placeholder="Cidade ou região" />
      <Chips>
        <Chip label="Todos" ativo={categoria === "todos"} onPress={() => setCategoria("todos")} />
        {(Object.keys(CATEGORIA) as CategoriaRoteiro[]).map((id) => (
          <Chip key={id} icone={CATEGORIA[id].icone} label={CATEGORIA[id].label} ativo={categoria === id} onPress={() => setCategoria(id)} />
        ))}
      </Chips>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 20 }}>
        <Txt v="pequeno">{carregando ? "Buscando…" : `${tours.length} ${tours.length === 1 ? "passeio" : "passeios"}`}</Txt>
        {temFiltro ? (
          <Txt v="rotulo" cor={colors.orange} onPress={() => { setBusca(""); setLocal(""); setCategoria("todos"); }}>
            Limpar filtros
          </Txt>
        ) : null}
      </View>
      {carregando && tours.length === 0 ? <Carregando /> : null}
      {tours.map((tour) => (
        <CartaoRoteiro
          key={tour.id}
          roteiro={tour}
          favorito={favoritos[tour.id]}
          aoFavoritar={user?.tipo === "GUIA" || user?.tipo === "ADMIN" ? undefined : () => alternarFavorito(tour.id)}
          onPress={() => navigation.navigate("DetalheRoteiro", { id: tour.id })}
        />
      ))}
      {!carregando && tours.length === 0 ? (
        <Vazio
          icone="search-outline"
          titulo="Nenhum passeio encontrado"
          texto={busca ? `Nada para “${busca}”.` : "Tente outra categoria ou cidade."}
          acao={temFiltro ? { titulo: "Limpar filtros", onPress: () => { setBusca(""); setLocal(""); setCategoria("todos"); } } : undefined}
        />
      ) : null}
    </Tela>
  );
}
