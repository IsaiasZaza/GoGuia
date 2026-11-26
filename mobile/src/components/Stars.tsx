import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { colors, fonts } from "../theme";

export function rotuloNota(nota: number) {
  if (nota >= 4.5) return "Excelente";
  if (nota >= 3.5) return "Muito bom";
  if (nota >= 2.5) return "Razoável";
  if (nota >= 1.5) return "Ruim";
  if (nota > 0) return "Horrível";
  return "Sem avaliações";
}

export function formatarNota(nota: number) {
  return nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function textoNota(nota?: number | null, total?: number | null) {
  const notaValida = typeof nota === "number" && Number.isFinite(nota) ? nota : 0;
  if (notaValida <= 0) return "Novo";
  if (typeof total === "number" && Number.isFinite(total)) {
    if (total <= 0) return "Novo";
    return `${formatarNota(notaValida)} (${total})`;
  }
  return formatarNota(notaValida);
}

export function Nota({ nota, total, claro }: { nota?: number | null; total?: number | null; claro?: boolean }) {
  const valida = typeof nota === "number" && nota > 0 && (total == null || total > 0);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Ionicons name={valida ? "star" : "sparkles"} size={14} color={valida ? colors.star : colors.orange} />
      <Text style={{ fontFamily: fonts.bold, fontSize: 13, color: claro ? colors.white : colors.text }}>
        {valida ? formatarNota(nota!) : "Novo"}
      </Text>
      {valida && total ? <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: claro ? "rgba(255,255,255,0.8)" : colors.muted }}>({total})</Text> : null}
    </View>
  );
}

export function Estrelas({ nota, tamanho = 16 }: { nota: number; tamanho?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((posicao) => {
        const preenchimento = nota - (posicao - 1);
        const nome = preenchimento >= 0.75 ? "star" : preenchimento >= 0.25 ? "star-half" : "star-outline";
        return <Ionicons key={posicao} name={nome} size={tamanho} color={preenchimento >= 0.25 ? colors.star : "#D6D1C9"} />;
      })}
    </View>
  );
}
