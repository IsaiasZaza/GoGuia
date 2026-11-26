import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { CartaoRoteiro } from "../components/CartaoRoteiro";
import { formatarNota, rotuloNota } from "../components/Stars";
import { Tela } from "../components/Tela";
import { Avatar, Carregando, Cartao, Secao, Selo, Txt, Vazio } from "../components/ui";
import type { RootStackParamList } from "../navigation/types";
import { perfilGuiaPublico, type PerfilGuia } from "../services/dominio";
import { colors, radius } from "../theme";

export function PerfilGuiaScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "PerfilGuia">>();
  const [perfil, setPerfil] = useState<PerfilGuia | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    perfilGuiaPublico(route.params.id)
      .then(setPerfil)
      .catch(() => setErro(true));
  }, [route.params.id]);

  const lugar = perfil ? [perfil.cidade, perfil.estado].filter(Boolean).join(" · ") : "";
  const temNota = (perfil?.totalAvaliacoes ?? 0) > 0;

  return (
    <Tela titulo="Guia">
      {!perfil && !erro ? <Carregando /> : null}
      {erro ? <Vazio icone="person-outline" titulo="Perfil indisponível" texto="Ele aparece aqui assim que for publicado." /> : null}
      {perfil ? (
        <>
          <View style={styles.topo}>
            <Avatar nome={perfil.nomeCompleto} uri={perfil.fotoUrl} tamanho={84} claro />
            <View style={{ alignItems: "center", gap: 4 }}>
              <Txt v="h1" cor={colors.white} style={{ textAlign: "center" }}>{perfil.nomeCompleto}</Txt>
              {lugar ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.8)" />
                  <Txt v="pequeno" cor="rgba(255,255,255,0.8)">{lugar}</Txt>
                </View>
              ) : null}
            </View>
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Txt v="h2" cor={colors.white}>{temNota ? formatarNota(perfil.notaMedia) : "Novo"}</Txt>
                <Txt v="mini" cor="rgba(255,255,255,0.7)">{temNota ? rotuloNota(perfil.notaMedia) : "Sem notas"}</Txt>
              </View>
              <View style={styles.separador} />
              <View style={styles.stat}>
                <Txt v="h2" cor={colors.white}>{perfil.totalAvaliacoes}</Txt>
                <Txt v="mini" cor="rgba(255,255,255,0.7)">Avaliações</Txt>
              </View>
              <View style={styles.separador} />
              <View style={styles.stat}>
                <Txt v="h2" cor={colors.white}>{perfil.roteiros.length}</Txt>
                <Txt v="mini" cor="rgba(255,255,255,0.7)">Passeios</Txt>
              </View>
            </View>
          </View>

          <Cartao style={{ gap: 10 }}>
            <Txt v="h3">Sobre</Txt>
            <Txt v="corpo" cor={colors.muted}>{perfil.bio || "Este guia ainda não escreveu sobre si."}</Txt>
            {perfil.idiomas.length ? (
              <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
                {perfil.idiomas.map((idioma) => (
                  <Selo key={idioma} tom="navy" icone="language-outline" texto={idioma[0].toUpperCase() + idioma.slice(1)} />
                ))}
              </View>
            ) : null}
          </Cartao>

          <Secao titulo="Passeios">
            {perfil.roteiros.map((roteiro) => (
              <CartaoRoteiro key={roteiro.id} roteiro={roteiro} onPress={() => navigation.navigate("DetalheRoteiro", { id: roteiro.id })} />
            ))}
            {perfil.roteiros.length === 0 ? <Vazio icone="map-outline" titulo="Nenhum passeio ativo" /> : null}
          </Secao>
        </>
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { backgroundColor: colors.navy, borderRadius: radius.xl, padding: 24, alignItems: "center", gap: 14 },
  stats: { flexDirection: "row", alignSelf: "stretch", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: radius.lg, paddingVertical: 12 },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  separador: { width: 1, backgroundColor: "rgba(255,255,255,0.15)" },
});
