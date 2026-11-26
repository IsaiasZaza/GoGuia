import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { partesData } from "../format";
import { formatBRL, type CategoriaRoteiro, type RoteiroListaItem } from "../services/dominio";
import { colors, fonts, radius, shadow } from "../theme";
import { Nota } from "./Stars";
import { Info, Txt, type Icone } from "./ui";

export const CATEGORIA: Record<CategoriaRoteiro, { label: string; icone: Icone }> = {
  lazer: { label: "Aventura", icone: "bicycle-outline" },
  cultural: { label: "Cultura", icone: "library-outline" },
  rural: { label: "Natureza", icone: "leaf-outline" },
};

export function BotaoFavorito({ ativo, onPress }: { ativo: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={ativo ? "Remover dos favoritos" : "Salvar nos favoritos"}
      style={({ pressed }) => [styles.coracao, pressed && { transform: [{ scale: 0.9 }] }]}
    >
      <Ionicons name={ativo ? "heart" : "heart-outline"} size={20} color={ativo ? colors.orange : colors.text} />
    </Pressable>
  );
}

export function Imagem({ uri, altura, raio = 0 }: { uri?: string | null; altura: number; raio?: number }) {
  if (uri) return <Image source={{ uri }} style={{ height: altura, width: "100%", borderRadius: raio, backgroundColor: colors.line }} />;
  return (
    <View style={{ height: altura, borderRadius: raio, backgroundColor: colors.navySoft, alignItems: "center", justifyContent: "center" }}>
      <Ionicons name="image-outline" size={28} color={colors.faint} />
    </View>
  );
}

export function CartaoRoteiro({
  roteiro,
  onPress,
  favorito,
  aoFavoritar,
  compacto,
}: {
  roteiro: RoteiroListaItem;
  onPress: () => void;
  favorito?: boolean;
  aoFavoritar?: () => void;
  compacto?: boolean;
}) {
  const cat = CATEGORIA[roteiro.categoria];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.cartao, compacto && { width: 260 }, pressed && { transform: [{ scale: 0.985 }], opacity: 0.95 }]}
    >
      <View>
        <Imagem uri={roteiro.imageUrl} altura={compacto ? 150 : 190} />
        {cat ? (
          <View style={styles.categoria}>
            <Ionicons name={cat.icone} size={13} color={colors.text} />
            <Text style={styles.categoriaTxt}>{cat.label}</Text>
          </View>
        ) : null}
        {aoFavoritar ? (
          <View style={{ position: "absolute", right: 12, top: 12 }}>
            <BotaoFavorito ativo={Boolean(favorito)} onPress={aoFavoritar} />
          </View>
        ) : null}
      </View>
      <View style={{ padding: 14, gap: 6 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
          <Txt v="h3" numberOfLines={compacto ? 1 : 2} style={{ flex: 1 }}>{roteiro.titulo}</Txt>
          <Nota nota={roteiro.notaMedia} total={roteiro.totalAvaliacoes} />
        </View>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <Info icone="location-outline" texto={roteiro.local} />
          {roteiro.duracao ? <Info icone="time-outline" texto={roteiro.duracao} /> : null}
        </View>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4, marginTop: 2 }}>
          <Txt v="h3" cor={colors.orangeDark}>{formatBRL(roteiro.preco)}</Txt>
          <Txt v="pequeno">/ pessoa</Txt>
        </View>
      </View>
    </Pressable>
  );
}

export function BlocoData({ iso, horario, escuro }: { iso: string; horario?: string; escuro?: boolean }) {
  const p = partesData(iso);
  return (
    <View style={[styles.data, escuro && { backgroundColor: colors.navy }]}>
      <Text style={[styles.dataMes, escuro && { color: "rgba(255,255,255,0.75)" }]}>{p.mes}</Text>
      <Text style={[styles.dataDia, escuro && { color: colors.white }]}>{p.dia}</Text>
      {horario ? <Text style={[styles.dataHora, escuro && { color: "rgba(255,255,255,0.85)" }]}>{horario}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: "hidden", ...shadow },
  categoria: {
    position: "absolute",
    left: 12,
    top: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 999,
    paddingHorizontal: 10,
    height: 28,
  },
  categoriaTxt: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text },
  coracao: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.94)", alignItems: "center", justifyContent: "center" },
  data: { width: 58, borderRadius: 14, backgroundColor: colors.orangeSoft, alignItems: "center", paddingVertical: 8 },
  dataMes: { fontFamily: fonts.bold, fontSize: 11, color: colors.orangeDark, textTransform: "uppercase" },
  dataDia: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 26, color: colors.text },
  dataHora: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted },
});
