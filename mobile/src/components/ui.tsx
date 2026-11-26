import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadow } from "../theme";

export type Icone = keyof typeof Ionicons.glyphMap;

type Variante = "display" | "h1" | "h2" | "h3" | "corpo" | "forte" | "pequeno" | "mini" | "rotulo";

const VARIANTES: Record<Variante, TextStyle> = {
  display: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: 36, letterSpacing: -0.6, color: colors.text },
  h1: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: colors.text },
  h2: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, letterSpacing: -0.2, color: colors.text },
  h3: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  corpo: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  forte: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  pequeno: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.muted },
  mini: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, color: colors.muted },
  rotulo: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.text },
};

export function Txt({ v = "corpo", cor, style, ...props }: TextProps & { v?: Variante; cor?: string }) {
  return <Text {...props} style={[VARIANTES[v], cor ? { color: cor } : null, style]} />;
}

export function BotaoIcone({
  icone,
  onPress,
  rotulo,
  cor = colors.text,
  fundo = colors.white,
  tamanho = 40,
  sombra = false,
}: {
  icone: Icone;
  onPress?: () => void;
  rotulo: string;
  cor?: string;
  fundo?: string;
  tamanho?: number;
  sombra?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      hitSlop={6}
      style={({ pressed }) => [
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: fundo, alignItems: "center", justifyContent: "center" },
        sombra && shadow,
        pressed && { opacity: 0.7, transform: [{ scale: 0.96 }] },
      ]}
    >
      <Ionicons name={icone} size={Math.round(tamanho * 0.5)} color={cor} />
    </Pressable>
  );
}

export function Campo({
  label,
  icone,
  erro,
  dica,
  style,
  secureTextEntry,
  multiline,
  ...props
}: TextInputProps & { label?: string; icone?: Icone; erro?: string | null; dica?: string }) {
  const [foco, setFoco] = useState(false);
  const [mostrar, setMostrar] = useState(false);
  const senha = Boolean(secureTextEntry);
  return (
    <View style={{ gap: 6 }}>
      {label ? <Txt v="rotulo">{label}</Txt> : null}
      <View
        style={[
          styles.campo,
          multiline && { alignItems: "flex-start", paddingVertical: 12 },
          foco && { borderColor: colors.orange, backgroundColor: colors.white },
          erro ? { borderColor: colors.red } : null,
        ]}
      >
        {icone ? <Ionicons name={icone} size={18} color={foco ? colors.orange : colors.faint} style={multiline ? { marginTop: 2 } : null} /> : null}
        <TextInput
          placeholderTextColor={colors.faint}
          selectionColor={colors.orange}
          cursorColor={colors.orange}
          secureTextEntry={senha && !mostrar}
          multiline={multiline}
          onFocus={(e) => {
            setFoco(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFoco(false);
            props.onBlur?.(e);
          }}
          style={[styles.input, multiline && { minHeight: 88, textAlignVertical: "top" }, style]}
          {...props}
        />
        {senha ? (
          <Pressable onPress={() => setMostrar((v) => !v)} hitSlop={10} accessibilityLabel={mostrar ? "Ocultar senha" : "Mostrar senha"}>
            <Ionicons name={mostrar ? "eye-off-outline" : "eye-outline"} size={20} color={colors.faint} />
          </Pressable>
        ) : null}
      </View>
      {erro ? <Txt v="pequeno" cor={colors.red}>{erro}</Txt> : dica ? <Txt v="pequeno">{dica}</Txt> : null}
    </View>
  );
}

type VarianteBotao = "laranja" | "navy" | "outline" | "ghost" | "perigo" | "suave";

export function Botao({
  titulo,
  onPress,
  carregando,
  variante = "laranja",
  disabled,
  icone,
  pequeno,
  style,
}: {
  titulo: string;
  onPress?: () => void;
  carregando?: boolean;
  variante?: VarianteBotao;
  disabled?: boolean;
  icone?: Icone;
  pequeno?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const fundo: Record<VarianteBotao, ViewStyle> = {
    laranja: { backgroundColor: colors.orange },
    navy: { backgroundColor: colors.navy },
    outline: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border },
    ghost: { backgroundColor: "transparent" },
    perigo: { backgroundColor: colors.redBg },
    suave: { backgroundColor: colors.orangeSoft },
  };
  const cor =
    variante === "laranja" || variante === "navy"
      ? colors.white
      : variante === "perigo"
        ? colors.red
        : variante === "suave"
          ? colors.orangeDark
          : colors.text;
  const bloqueado = disabled || carregando;
  return (
    <Pressable
      onPress={onPress}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(bloqueado), busy: Boolean(carregando) }}
      style={({ pressed }) => [
        styles.btn,
        pequeno && styles.btnPequeno,
        fundo[variante],
        disabled && !carregando && { opacity: 0.45 },
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={cor} />
      ) : (
        <>
          {icone ? <Ionicons name={icone} size={pequeno ? 16 : 18} color={cor} /> : null}
          <Text style={[styles.btnTxt, pequeno && { fontSize: 14 }, { color: cor }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Aviso({ tipo, texto }: { tipo: "sucesso" | "erro" | "info"; texto: string }) {
  const fundo = tipo === "sucesso" ? colors.greenBg : tipo === "erro" ? colors.redBg : colors.amberBg;
  const cor = tipo === "sucesso" ? colors.green : tipo === "erro" ? colors.red : colors.amber;
  const icone: Icone = tipo === "sucesso" ? "checkmark-circle" : tipo === "erro" ? "alert-circle" : "information-circle";
  return (
    <View style={[styles.aviso, { backgroundColor: fundo }]} accessibilityRole="alert">
      <Ionicons name={icone} size={20} color={cor} />
      <Txt v="forte" cor={cor} style={{ flex: 1, fontSize: 14 }}>{texto}</Txt>
    </View>
  );
}

export function Vazio({
  titulo,
  texto,
  icone = "compass-outline",
  acao,
}: {
  titulo: string;
  texto?: string;
  icone?: Icone;
  acao?: { titulo: string; onPress: () => void };
}) {
  return (
    <View style={styles.vazio}>
      <View style={styles.vazioIcone}>
        <Ionicons name={icone} size={28} color={colors.orange} />
      </View>
      <Txt v="h3" style={{ textAlign: "center" }}>{titulo}</Txt>
      {texto ? <Txt v="pequeno" style={{ textAlign: "center", maxWidth: 280 }}>{texto}</Txt> : null}
      {acao ? <Botao titulo={acao.titulo} onPress={acao.onPress} pequeno style={{ marginTop: 8, alignSelf: "center", paddingHorizontal: 22 }} /> : null}
    </View>
  );
}

export function Carregando({ texto }: { texto?: string }) {
  return (
    <View style={{ paddingVertical: 40, alignItems: "center", gap: 10 }}>
      <ActivityIndicator color={colors.orange} size="large" />
      {texto ? <Txt v="pequeno">{texto}</Txt> : null}
    </View>
  );
}

export function Cartao({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.cartao, style, pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.cartao, style]}>{children}</View>;
}

export type Tom = "laranja" | "verde" | "vermelho" | "ambar" | "azul" | "cinza" | "navy";

const TONS: Record<Tom, { fundo: string; cor: string }> = {
  laranja: { fundo: colors.orangeSoft, cor: colors.orangeDark },
  verde: { fundo: colors.greenBg, cor: colors.green },
  vermelho: { fundo: colors.redBg, cor: colors.red },
  ambar: { fundo: colors.amberBg, cor: colors.amber },
  azul: { fundo: colors.blueBg, cor: colors.blue },
  cinza: { fundo: "#F0EFEC", cor: colors.muted },
  navy: { fundo: colors.navySoft, cor: colors.navy },
};

export function Selo({ texto, tom = "cinza", icone }: { texto: string; tom?: Tom; icone?: Icone }) {
  const t = TONS[tom];
  return (
    <View style={[styles.selo, { backgroundColor: t.fundo }]}>
      {icone ? <Ionicons name={icone} size={12} color={t.cor} /> : null}
      <Text style={{ color: t.cor, fontSize: 12, fontFamily: fonts.bold }}>{texto}</Text>
    </View>
  );
}

export function Chip({
  label,
  ativo,
  onPress,
  icone,
}: {
  label: string;
  ativo?: boolean;
  onPress?: () => void;
  icone?: Icone;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(ativo) }}
      style={({ pressed }) => [styles.chip, ativo ? styles.chipAtivo : styles.chipOff, pressed && { opacity: 0.8 }]}
    >
      {icone ? <Ionicons name={icone} size={15} color={ativo ? colors.white : colors.text} /> : null}
      <Text style={{ color: ativo ? colors.white : colors.text, fontFamily: fonts.semibold, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Chips({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
      {children}
    </ScrollView>
  );
}

export function Segmento<T extends string>({
  opcoes,
  valor,
  onChange,
}: {
  opcoes: { id: T; label: string; contador?: number }[];
  valor: T;
  onChange: (valor: T) => void;
}) {
  return (
    <View style={styles.segmento}>
      {opcoes.map((op) => {
        const ativo = op.id === valor;
        return (
          <Pressable
            key={op.id}
            onPress={() => onChange(op.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            style={[styles.segItem, ativo && styles.segAtivo]}
          >
            <Text numberOfLines={1} style={{ fontFamily: ativo ? fonts.bold : fonts.semibold, fontSize: 13, color: ativo ? colors.text : colors.muted }}>
              {op.label}
            </Text>
            {op.contador ? (
              <View style={styles.segContador}>
                <Text style={{ color: colors.white, fontFamily: fonts.bold, fontSize: 10 }}>{op.contador}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Secao({
  titulo,
  acao,
  children,
  style,
}: {
  titulo: string;
  acao?: { label: string; onPress: () => void };
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ gap: 12, marginTop: 12 }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Txt v="h2">{titulo}</Txt>
        {acao ? (
          <Pressable onPress={acao.onPress} hitSlop={8}>
            <Txt v="rotulo" cor={colors.orange}>{acao.label}</Txt>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function Info({ icone, texto, cor = colors.muted }: { icone: Icone; texto: string; cor?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Ionicons name={icone} size={15} color={cor} />
      <Txt v="pequeno" cor={cor} numberOfLines={1} style={{ flexShrink: 1 }}>{texto}</Txt>
    </View>
  );
}

export function Avatar({ nome, uri, tamanho = 44, claro }: { nome?: string; uri?: string | null; tamanho?: number; claro?: boolean }) {
  const iniciais = (nome || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  if (uri) return <Image source={{ uri }} style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2 }} />;
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: claro ? "rgba(255,255,255,0.18)" : colors.orangeSoft, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: tamanho * 0.36, color: claro ? colors.white : colors.orangeDark }}>{iniciais}</Text>
    </View>
  );
}

export function Stepper({ valor, min = 1, max, onChange }: { valor: number; min?: number; max: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
      <BotaoIcone icone="remove" rotulo="Diminuir" fundo={valor <= min ? colors.line : colors.navySoft} cor={valor <= min ? colors.faint : colors.navy} tamanho={38} onPress={() => valor > min && onChange(valor - 1)} />
      <Txt v="h2" style={{ minWidth: 24, textAlign: "center" }}>{valor}</Txt>
      <BotaoIcone icone="add" rotulo="Aumentar" fundo={valor >= max ? colors.line : colors.navySoft} cor={valor >= max ? colors.faint : colors.navy} tamanho={38} onPress={() => valor < max && onChange(valor + 1)} />
    </View>
  );
}

export function ItemLista({
  icone,
  titulo,
  subtitulo,
  onPress,
  direita,
  perigo,
  ultimo,
}: {
  icone: Icone;
  titulo: string;
  subtitulo?: string;
  onPress?: () => void;
  direita?: ReactNode;
  perigo?: boolean;
  ultimo?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, !ultimo && styles.itemLinha, pressed && { backgroundColor: colors.line }]}>
      <View style={[styles.itemIcone, perigo && { backgroundColor: colors.redBg }]}>
        <Ionicons name={icone} size={19} color={perigo ? colors.red : colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt v="forte" cor={perigo ? colors.red : colors.text}>{titulo}</Txt>
        {subtitulo ? <Txt v="pequeno">{subtitulo}</Txt> : null}
      </View>
      {direita ?? (onPress && !perigo ? <Ionicons name="chevron-forward" size={18} color={colors.faint} /> : null)}
    </Pressable>
  );
}

export function Linha({ rotulo, valor, destaque, cor }: { rotulo: string; valor: string; destaque?: boolean; cor?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <Txt v={destaque ? "h3" : "corpo"} cor={destaque ? colors.text : colors.muted}>{rotulo}</Txt>
      <Txt v={destaque ? "h2" : "forte"} cor={cor}>{valor}</Txt>
    </View>
  );
}

export function Divisor() {
  return <View style={{ height: 1, backgroundColor: colors.line }} />;
}

export function Folha({
  visivel,
  aoFechar,
  titulo,
  children,
  cheia,
}: {
  visivel: boolean;
  aoFechar: () => void;
  titulo: string;
  children: ReactNode;
  cheia?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={aoFechar} statusBarTranslucent>
      <View style={styles.folhaFundo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={aoFechar} accessibilityLabel="Fechar" />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[styles.folha, { paddingBottom: 20 + insets.bottom, maxHeight: cheia ? undefined : "88%" }, cheia && { height: "92%" }]}>
            <View style={styles.folhaAlca} />
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <Txt v="h2">{titulo}</Txt>
              <BotaoIcone icone="close" rotulo="Fechar" fundo={colors.line} tamanho={34} onPress={aoFechar} />
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  input: { flex: 1, color: colors.text, fontSize: 15, fontFamily: fonts.medium, paddingVertical: 12 },
  btn: {
    borderRadius: radius.pill,
    minHeight: 52,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  btnPequeno: { minHeight: 40, paddingHorizontal: 14 },
  btnTxt: { fontFamily: fonts.bold, fontSize: 15 },
  aviso: { borderRadius: radius.md, padding: 12, flexDirection: "row", gap: 10, alignItems: "center" },
  vazio: { backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 32, paddingHorizontal: 20, alignItems: "center", gap: 6 },
  vazioIcone: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  cartao: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow },
  selo: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
  chip: { borderRadius: radius.pill, paddingHorizontal: 14, height: 38, flexDirection: "row", alignItems: "center", gap: 6 },
  chipAtivo: { backgroundColor: colors.navy },
  chipOff: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border },
  segmento: { flexDirection: "row", backgroundColor: "#ECE8E1", borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1, height: 38, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6, paddingHorizontal: 6 },
  segAtivo: { backgroundColor: colors.white, ...shadow },
  segContador: { backgroundColor: colors.orange, borderRadius: 9, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  item: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingHorizontal: 16 },
  itemLinha: { borderBottomWidth: 1, borderBottomColor: colors.line },
  itemIcone: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.navySoft, alignItems: "center", justifyContent: "center" },
  folhaFundo: { flex: 1, backgroundColor: "rgba(20,38,74,0.45)", justifyContent: "flex-end" },
  folha: { backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingHorizontal: 20, paddingTop: 10 },
  folhaAlca: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#D9D3CA", marginBottom: 12 },
});
