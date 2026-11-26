import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { colors } from "../theme";
import { Txt, type Icone } from "./ui";

export function Destaque({ icone, titulo, texto, tom = "laranja" }: { icone: Icone; titulo: string; texto?: string; tom?: "laranja" | "verde" | "vermelho" }) {
  const fundo = tom === "verde" ? colors.greenBg : tom === "vermelho" ? colors.redBg : colors.orangeSoft;
  const cor = tom === "verde" ? colors.green : tom === "vermelho" ? colors.red : colors.orange;
  return (
    <View style={{ alignItems: "center", gap: 10, paddingTop: 24, paddingBottom: 8 }}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: fundo, alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
        <Ionicons name={icone} size={38} color={cor} />
      </View>
      <Txt v="h1" style={{ textAlign: "center" }}>{titulo}</Txt>
      {texto ? <Txt v="corpo" cor={colors.muted} style={{ textAlign: "center", maxWidth: 320 }}>{texto}</Txt> : null}
    </View>
  );
}
