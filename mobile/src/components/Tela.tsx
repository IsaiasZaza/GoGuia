import { useNavigation } from "@react-navigation/native";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme";
import { BarraAbas } from "./Abas";
import { AppHeader } from "./AppHeader";
import { BotaoIcone, Txt } from "./ui";

export function Tela({
  children,
  titulo,
  acaoDireita,
  abas = false,
  rodape,
  scroll = true,
  semCabecalho = false,
  aoVoltar,
}: {
  children: ReactNode;
  titulo?: string;
  acaoDireita?: ReactNode;
  abas?: boolean;
  rodape?: ReactNode;
  scroll?: boolean;
  semCabecalho?: boolean;
  aoVoltar?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const temBase = abas || Boolean(rodape);
  const corpo = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scroll, { paddingBottom: temBase ? 28 : 28 + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.flex}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.tela} edges={["top", "left", "right"]}>
      {semCabecalho ? null : titulo !== undefined ? (
        <CabecalhoInterno titulo={titulo} acaoDireita={acaoDireita} aoVoltar={aoVoltar} />
      ) : (
        <AppHeader />
      )}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {corpo}
        {rodape ? <View style={[styles.rodape, { paddingBottom: 12 + (abas ? 0 : insets.bottom) }]}>{rodape}</View> : null}
      </KeyboardAvoidingView>
      {abas ? <BarraAbas /> : null}
    </SafeAreaView>
  );
}

export function CabecalhoInterno({ titulo, acaoDireita, aoVoltar }: { titulo: string; acaoDireita?: ReactNode; aoVoltar?: () => void }) {
  const navigation = useNavigation();
  const voltar = () => {
    if (aoVoltar) return aoVoltar();
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate("Home");
  };
  return (
    <View style={styles.cabecalho}>
      <BotaoIcone icone="chevron-back" onPress={voltar} rotulo="Voltar" />
      <Txt v="h3" numberOfLines={1} style={{ flex: 1, textAlign: "center" }}>{titulo}</Txt>
      <View style={{ minWidth: 40, alignItems: "flex-end" }}>{acaoDireita}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  cabecalho: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  rodape: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
