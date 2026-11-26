import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, Switch, View } from "react-native";
import { Imagem } from "../components/CartaoRoteiro";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo, Cartao, Divisor, Linha, Secao, Txt, type Icone } from "../components/ui";
import { dataBr } from "../format";
import type { RootStackParamList } from "../navigation/types";
import { getApiErrorMessage } from "../services/auth";
import {
  aplicarCupom,
  carteiraTurista,
  consultarPagamento,
  detalheReserva,
  formatBRL,
  pagarReserva,
  type CupomAplicado,
  type PagamentoPix,
  type Reserva,
} from "../services/dominio";
import { colors, radius, shadow } from "../theme";

export function PagamentoScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "Pagamento">>();
  const id = route.params.id;
  const [method, setMethod] = useState<"none" | "pix" | "card">("none");
  const [reserva, setReserva] = useState<Reserva | null>(null);
  const [pix, setPix] = useState<PagamentoPix | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [codigo, setCodigo] = useState("");
  const [cupom, setCupom] = useState<CupomAplicado | null>(null);
  const [aplicando, setAplicando] = useState(false);
  const [usarCashback, setUsarCashback] = useState(false);
  const [cashback, setCashback] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const pago = pix?.status === "PAGO";

  useEffect(() => {
    detalheReserva(id).then(setReserva).catch(() => setReserva(null));
    carteiraTurista().then((carteira) => setCashback(carteira.cashback)).catch(() => setCashback(0));
  }, [id]);

  useEffect(() => {
    if (method !== "pix") return;
    let ativo = true;
    const carregar = () => consultarPagamento(id).then((data) => { if (ativo) setPix(data); }).catch(() => undefined);
    pagarReserva(id, "PIX", { codigoCupom: cupom?.codigo, usarCashback })
      .then((data) => { if (ativo) setPix(data); })
      .catch((error) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (ativo && status !== 409) setErro(getApiErrorMessage(error, "Não deu para gerar o PIX."));
        carregar();
      });
    const timer = setInterval(carregar, 3000);
    return () => {
      ativo = false;
      clearInterval(timer);
    };
  }, [method, id, cupom?.codigo, usarCashback]);

  useEffect(() => {
    if (!copiado) return;
    const timer = setTimeout(() => setCopiado(false), 2000);
    return () => clearTimeout(timer);
  }, [copiado]);

  const total = pix?.total ?? cupom?.total ?? reserva?.total ?? 0;
  const desconto = pix?.desconto ?? cupom?.desconto ?? 0;

  const escolherCartao = () => {
    setMethod("card");
    setErro(null);
    pagarReserva(id, "CARTAO", { codigoCupom: cupom?.codigo, usarCashback }).catch((error) =>
      setErro(getApiErrorMessage(error, "Cartão indisponível no momento."))
    );
  };

  const aplicar = () => {
    if (!codigo.trim()) return;
    setErro(null);
    setAplicando(true);
    aplicarCupom(id, codigo.trim())
      .then(setCupom)
      .catch((error) => setErro(getApiErrorMessage(error, "Cupom inválido.")))
      .finally(() => setAplicando(false));
  };

  if (pago) {
    return (
      <Tela titulo="Pagamento" aoVoltar={() => navigation.navigate("Agendamentos")}>
        <View style={{ alignItems: "center", gap: 12, paddingTop: 40 }}>
          <View style={styles.sucesso}>
            <Ionicons name="checkmark" size={48} color={colors.white} />
          </View>
          <Txt v="h1" style={{ textAlign: "center" }}>Pagamento confirmado</Txt>
          <Txt v="corpo" cor={colors.muted} style={{ textAlign: "center", maxWidth: 300 }}>
            Avisamos quando o guia confirmar sua reserva.
          </Txt>
          <Txt v="h2" cor={colors.orangeDark}>{formatBRL(total)}</Txt>
        </View>
        <View style={{ gap: 10, marginTop: 24 }}>
          <Botao titulo="Ver minhas reservas" icone="calendar-outline" onPress={() => navigation.navigate("Agendamentos")} />
          <Botao titulo="Explorar mais passeios" variante="outline" onPress={() => navigation.navigate("Roteiros")} />
        </View>
      </Tela>
    );
  }

  return (
    <Tela titulo="Pagamento">
      {reserva ? (
        <Cartao style={{ flexDirection: "row", gap: 12, padding: 10, alignItems: "center" }}>
          <View style={{ width: 72 }}><Imagem uri={reserva.roteiro.imageUrl} altura={72} raio={14} /></View>
          <View style={{ flex: 1, gap: 3 }}>
            <Txt v="h3" numberOfLines={1}>{reserva.roteiro.titulo}</Txt>
            <Txt v="pequeno">{dataBr(reserva.data)} · {reserva.horario}</Txt>
            <Txt v="pequeno">{reserva.quantidade} {reserva.quantidade === 1 ? "pessoa" : "pessoas"} · {reserva.guia.nomeCompleto}</Txt>
          </View>
        </Cartao>
      ) : null}

      {erro ? <Aviso tipo="erro" texto={erro} /> : null}

      <Secao titulo="Como você quer pagar?">
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Metodo icone="qr-code-outline" titulo="PIX" texto="Aprovação na hora" ativo={method === "pix"} onPress={() => { setErro(null); setMethod("pix"); }} />
          <Metodo icone="card-outline" titulo="Cartão" texto="Crédito ou débito" ativo={method === "card"} onPress={escolherCartao} />
        </View>
      </Secao>

      {method === "pix" ? (
        <Cartao style={{ alignItems: "center", gap: 14 }}>
          {pix?.qrCode ? (
            <Image source={{ uri: pix.qrCode }} style={{ width: 180, height: 180 }} />
          ) : (
            <View style={styles.qr}>
              {pix ? <Ionicons name="qr-code" size={120} color={colors.text} /> : <ActivityIndicator color={colors.orange} />}
            </View>
          )}
          <View style={styles.copia}>
            <Txt v="pequeno" numberOfLines={1} selectable style={{ flex: 1 }}>{pix?.copiaECola || "Gerando código…"}</Txt>
          </View>
          <Botao
            titulo={copiado ? "Copiado!" : "Copiar código PIX"}
            icone={copiado ? "checkmark" : "copy-outline"}
            variante="navy"
            disabled={!pix?.copiaECola}
            style={{ alignSelf: "stretch" }}
            onPress={() => {
              if (!pix?.copiaECola) return;
              void Clipboard.setStringAsync(pix.copiaECola);
              setCopiado(true);
            }}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ActivityIndicator size="small" color={colors.orange} />
            <Txt v="pequeno">
              Aguardando pagamento{pix?.expiraEm ? ` · expira às ${new Date(pix.expiraEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}
            </Txt>
          </View>
        </Cartao>
      ) : null}

      {method === "card" ? (
        <Cartao style={{ gap: 12 }}>
          <Campo label="Número do cartão" icone="card-outline" placeholder="0000 0000 0000 0000" keyboardType="number-pad" maxLength={19} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}><Campo label="Validade" placeholder="MM/AA" keyboardType="number-pad" maxLength={5} /></View>
            <View style={{ flex: 1 }}><Campo label="CVV" placeholder="•••" secureTextEntry keyboardType="number-pad" maxLength={4} /></View>
          </View>
          <Aviso tipo="info" texto="Cartão em breve. Por enquanto, use PIX." />
        </Cartao>
      ) : null}

      <Secao titulo="Descontos">
        <Cartao style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <Campo icone="pricetag-outline" value={codigo} onChangeText={(valor) => setCodigo(valor.toUpperCase())} placeholder="Cupom" autoCapitalize="characters" />
            </View>
            <Botao titulo="Aplicar" variante="suave" carregando={aplicando} disabled={!codigo.trim()} onPress={aplicar} style={{ minHeight: 52 }} />
          </View>
          {cupom ? (
            <View style={styles.cupom}>
              <Ionicons name="checkmark-circle" size={18} color={colors.green} />
              <Txt v="forte" cor={colors.green} style={{ flex: 1, fontSize: 14 }}>{cupom.codigo} aplicado</Txt>
              <Txt v="forte" cor={colors.green} style={{ fontSize: 14 }}>−{formatBRL(cupom.desconto)}</Txt>
            </View>
          ) : null}
          <Divisor />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, opacity: cashback > 0 ? 1 : 0.5 }}>
            <View style={styles.iconeCashback}><Ionicons name="wallet-outline" size={18} color={colors.orangeDark} /></View>
            <View style={{ flex: 1 }}>
              <Txt v="forte">Usar cashback</Txt>
              <Txt v="pequeno">Saldo {formatBRL(cashback)}</Txt>
            </View>
            <Switch
              value={usarCashback}
              disabled={cashback <= 0}
              onValueChange={setUsarCashback}
              trackColor={{ true: colors.orange, false: colors.border }}
              thumbColor={colors.white}
            />
          </View>
        </Cartao>
      </Secao>

      <Secao titulo="Resumo">
        <Cartao style={{ gap: 10 }}>
          <Linha rotulo="Passeio" valor={reserva ? formatBRL(reserva.precoUnitario * reserva.quantidade) : "—"} />
          {reserva && reserva.extras > 0 ? <Linha rotulo="Extras" valor={formatBRL(reserva.extras)} /> : null}
          {desconto > 0 ? <Linha rotulo="Cupom" valor={`−${formatBRL(desconto)}`} cor={colors.green} /> : null}
          {(pix?.cashbackAplicado ?? 0) > 0 ? <Linha rotulo="Cashback" valor={`−${formatBRL(pix?.cashbackAplicado ?? 0)}`} cor={colors.green} /> : null}
          {usarCashback && !pix?.cashbackAplicado ? <Txt v="mini">O cashback entra ao gerar o PIX.</Txt> : null}
          <Divisor />
          <Linha destaque rotulo="Total" valor={reserva || pix?.total != null || cupom ? formatBRL(total) : "—"} />
        </Cartao>
      </Secao>
    </Tela>
  );
}

function Metodo({ icone, titulo, texto, ativo, onPress }: { icone: Icone; titulo: string; texto: string; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityState={{ selected: ativo }} style={[styles.metodo, ativo && styles.metodoAtivo]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Ionicons name={icone} size={24} color={ativo ? colors.orange : colors.navy} />
        <Ionicons name={ativo ? "radio-button-on" : "radio-button-off"} size={20} color={ativo ? colors.orange : colors.faint} />
      </View>
      <Txt v="h3">{titulo}</Txt>
      <Txt v="mini">{texto}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sucesso: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.green, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  metodo: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, gap: 6, borderWidth: 2, borderColor: "transparent", ...shadow },
  metodoAtivo: { borderColor: colors.orange },
  qr: { width: 180, height: 180, borderRadius: 16, backgroundColor: colors.line, alignItems: "center", justifyContent: "center" },
  copia: { alignSelf: "stretch", flexDirection: "row", backgroundColor: colors.bg, borderRadius: radius.md, padding: 12 },
  cupom: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.greenBg, borderRadius: radius.md, padding: 12 },
  iconeCashback: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" },
});
