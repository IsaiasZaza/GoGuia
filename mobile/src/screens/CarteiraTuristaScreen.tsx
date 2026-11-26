import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { STATUS_RESERVA } from "../components/status";
import { Tela } from "../components/Tela";
import { Carregando, Cartao, Secao, Selo, Txt, Vazio, type Icone } from "../components/ui";
import { dataBr } from "../format";
import { carteiraTurista, formatBRL, listarReservasTurista, type CarteiraTurista, type ReservaTuristaItem } from "../services/dominio";
import { colors, radius } from "../theme";

export function CarteiraTuristaScreen() {
  const navigation = useNavigation();
  const [carteira, setCarteira] = useState<CarteiraTurista>({ pagamentosRealizados: 0, creditosPromocionais: 0, cashback: 0, vouchers: 0 });
  const [reservas, setReservas] = useState<ReservaTuristaItem[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carteiraTurista().then(setCarteira).catch(() => undefined);
    listarReservasTurista().then((data) => setReservas(data.items)).catch(() => setReservas([])).finally(() => setCarregando(false));
  }, []);

  const stats: { icone: Icone; rotulo: string; valor: string }[] = [
    { icone: "receipt-outline", rotulo: "Já pago", valor: formatBRL(carteira.pagamentosRealizados) },
    { icone: "gift-outline", rotulo: "Créditos", valor: formatBRL(carteira.creditosPromocionais) },
    { icone: "pricetags-outline", rotulo: "Cupons", valor: String(carteira.vouchers) },
  ];

  return (
    <Tela titulo="Carteira">
      <View style={styles.saldo}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="wallet-outline" size={18} color="rgba(255,255,255,0.8)" />
          <Txt v="pequeno" cor="rgba(255,255,255,0.8)">Cashback disponível</Txt>
        </View>
        <Txt v="display" cor={colors.white} style={{ fontSize: 36, lineHeight: 42 }}>{formatBRL(carteira.cashback)}</Txt>
        <Txt v="pequeno" cor="rgba(255,255,255,0.75)">Você ganha 5% de volta em cada passeio concluído.</Txt>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {stats.map((s) => (
          <Cartao key={s.rotulo} style={{ flex: 1, gap: 6, padding: 14 }}>
            <Ionicons name={s.icone} size={20} color={colors.orange} />
            <Txt v="h3" numberOfLines={1} adjustsFontSizeToFit>{s.valor}</Txt>
            <Txt v="mini">{s.rotulo}</Txt>
          </Cartao>
        ))}
      </View>

      <Secao titulo="Movimentações" acao={{ label: "Ver reservas", onPress: () => navigation.navigate("Agendamentos") }}>
        {carregando ? <Carregando /> : null}
        {reservas.length ? (
          <Cartao style={{ padding: 0 }}>
            {reservas.map((reserva, i) => {
              const st = STATUS_RESERVA[reserva.status];
              return (
                <View key={reserva.id} style={[styles.mov, i < reservas.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt v="forte" numberOfLines={1}>{reserva.roteiro}</Txt>
                    <Txt v="mini">{dataBr(reserva.data)} · {reserva.horario}</Txt>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Txt v="forte">{formatBRL(reserva.total)}</Txt>
                    <Selo tom={st.tom} texto={st.label} />
                  </View>
                </View>
              );
            })}
          </Cartao>
        ) : null}
        {!carregando && reservas.length === 0 ? (
          <Vazio icone="receipt-outline" titulo="Sem movimentações" acao={{ titulo: "Explorar passeios", onPress: () => navigation.navigate("Roteiros") }} />
        ) : null}
      </Secao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  saldo: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: 22, gap: 6 },
  mov: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
});
