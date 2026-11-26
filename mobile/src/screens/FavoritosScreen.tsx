import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Imagem } from "../components/CartaoRoteiro";
import { Tela } from "../components/Tela";
import { BotaoIcone, Campo, Carregando, Cartao, Folha, Txt, Vazio } from "../components/ui";
import { desfavoritar, favoritar, listarFavoritos, listarRoteiros, type Favorito } from "../services/dominio";
import { colors } from "../theme";

interface Passeio {
  id: string;
  titulo: string;
  descricao: string;
  imageUrl: string;
}

export function FavoritosScreen() {
  const navigation = useNavigation();
  const [modal, setModal] = useState(false);
  const [buscaLista, setBuscaLista] = useState("");
  const [busca, setBusca] = useState("");
  const [favoritos, setFavoritos] = useState<Passeio[]>([]);
  const [resultados, setResultados] = useState<Passeio[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    listarFavoritos()
      .then((data) => setFavoritos(data.items.map((item: Favorito) => ({ id: item.roteiroId, titulo: item.titulo, descricao: item.descricao, imageUrl: item.imageUrl || "" }))))
      .catch(() => setFavoritos([]))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!modal) return;
    const timer = setTimeout(() => {
      listarRoteiros({ q: busca })
        .then((data) => setResultados(data.items.map((item) => ({ id: item.id, titulo: item.titulo, descricao: item.descricao, imageUrl: item.imageUrl || "" }))))
        .catch(() => setResultados([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [busca, modal]);

  const remover = (id: string) =>
    desfavoritar(id)
      .then(() => setFavoritos((prev) => prev.filter((fav) => fav.id !== id)))
      .catch(() => undefined);

  const termo = buscaLista.toLowerCase();
  const visiveis = favoritos.filter((item) => item.titulo.toLowerCase().includes(termo) || item.descricao.toLowerCase().includes(termo));

  return (
    <Tela titulo="Favoritos" acaoDireita={<BotaoIcone icone="add" rotulo="Adicionar favorito" fundo={colors.orange} cor={colors.white} onPress={() => setModal(true)} />}>
      {favoritos.length > 3 ? <Campo icone="search" value={buscaLista} onChangeText={setBuscaLista} placeholder="Buscar nos favoritos" /> : null}
      {carregando ? <Carregando /> : null}
      {visiveis.map((item) => (
        <Cartao key={item.id} onPress={() => navigation.navigate("DetalheRoteiro", { id: item.id })} style={styles.linha}>
          <View style={{ width: 84 }}><Imagem uri={item.imageUrl} altura={84} raio={14} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt v="h3" numberOfLines={1}>{item.titulo}</Txt>
            <Txt v="pequeno" numberOfLines={2}>{item.descricao}</Txt>
          </View>
          <Pressable onPress={() => remover(item.id)} hitSlop={10} accessibilityLabel="Remover dos favoritos">
            <Ionicons name="heart" size={24} color={colors.orange} />
          </Pressable>
        </Cartao>
      ))}
      {!carregando && visiveis.length === 0 ? (
        <Vazio icone="heart-outline" titulo="Nenhum favorito ainda" texto="Toque no coração de um passeio para guardar aqui." acao={{ titulo: "Adicionar", onPress: () => setModal(true) }} />
      ) : null}

      <Folha visivel={modal} aoFechar={() => setModal(false)} titulo="Adicionar favorito" cheia>
        <Campo icone="search" value={busca} onChangeText={setBusca} placeholder="Bike, Brasília, trilha…" autoFocus />
        {resultados.map((passeio) => {
          const salvo = favoritos.some((item) => item.id === passeio.id);
          return (
            <Cartao key={passeio.id} style={styles.linha}>
              <View style={{ width: 60 }}><Imagem uri={passeio.imageUrl} altura={60} raio={12} /></View>
              <View style={{ flex: 1 }}>
                <Txt v="forte" numberOfLines={1}>{passeio.titulo}</Txt>
                <Txt v="pequeno" numberOfLines={1}>{passeio.descricao}</Txt>
              </View>
              <BotaoIcone
                icone={salvo ? "heart" : "heart-outline"}
                rotulo={salvo ? "Salvo" : "Salvar"}
                fundo={salvo ? colors.orangeSoft : colors.line}
                cor={salvo ? colors.orange : colors.text}
                onPress={() => {
                  if (salvo) return;
                  favoritar(passeio.id)
                    .then(() => setFavoritos((prev) => (prev.some((item) => item.id === passeio.id) ? prev : [...prev, passeio])))
                    .catch(() => undefined);
                }}
              />
            </Cartao>
          );
        })}
      </Folha>
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, paddingRight: 16 },
});
