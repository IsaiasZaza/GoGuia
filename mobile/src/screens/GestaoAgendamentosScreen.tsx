import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BlocoData } from "../components/CartaoRoteiro";
import { STATUS_RESERVA } from "../components/status";
import { Tela } from "../components/Tela";
import { Avatar, Aviso, Botao, Carregando, Cartao, Divisor, Linha, Secao, Selo, Txt, Vazio } from "../components/ui";
import { dataBr } from "../format";
import {
  abrirConversa,
  aceitarReserva,
  detalheReservaGuia,
  formatBRL,
  listarReservasGuia,
  recusarReserva,
  resumoSemana,
  type ReservaGuiaDetalhe,
  type ReservaGuiaItem,
} from "../services/dominio";
import { colors, radius } from "../theme";

export function GestaoAgendamentosScreen() {
  const navigation = useNavigation();
  const [reservas, setReservas] = useState<ReservaGuiaItem[]>([]);
  const [resumo, setResumo] = useState({ totalReservas: 0, faturamentoPrevisto: 0 });
  const [carregando, setCarregando] = useState(true);
  const [detalhe, setDetalhe] = useState<ReservaGuiaDetalhe | null>(null);
  const [status, setStatus] = useState<ReservaGuiaDetalhe["status"] | null>(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = () => {
    listarReservasGuia("proximas")
      .then((data) => setReservas(data.items))
      .catch(() => setReservas([]))
      .finally(() => setCarregando(false));
    resumoSemana().then(setResumo).catch(() => undefined);
  };

  useEffect(() => {
    carregar();
  }, []);

  const pendentes = reservas.filter((item) => item.status === "PENDENTE").length;
  const statusAtual = status ?? detalhe?.status;

  const responder = (acao: "aceitar" | "recusar") => {
    if (!detalhe) return;
    setSalvando(true);
    const pedido = acao === "aceitar" ? aceitarReserva(detalhe.id) : recusarReserva(detalhe.id);
    pedido
      .then((r) => {
        setStatus(r.status);
        carregar();
      })
      .catch(() => undefined)
      .finally(() => setSalvando(false));
  };

  if (detalhe && statusAtual) {
    const st = STATUS_RESERVA[statusAtual];
    return (
      <Tela
        titulo="Reserva"
        aoVoltar={() => {
          setDetalhe(null);
          setStatus(null);
        }}
        rodape={
          statusAtual === "PENDENTE" ? (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Botao titulo="Recusar" icone="close" variante="outline" disabled={salvando} onPress={() => responder("recusar")} style={{ flex: 1 }} />
              <Botao titulo="Aceitar" icone="checkmark" carregando={salvando} onPress={() => responder("aceitar")} style={{ flex: 1 }} />
            </View>
          ) : (
            <Botao
              titulo="Abrir chat"
              icone="chatbubble-outline"
              variante="navy"
              onPress={() => abrirConversa(detalhe.id).then((conversa) => navigation.navigate("Chat", { id: conversa.id })).catch(() => navigation.navigate("Chat"))}
            />
          )
        }
      >
        <View style={styles.hero}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Avatar nome={detalhe.cliente.nomeCompleto} uri={detalhe.cliente.fotoUrl} tamanho={48} claro />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="h3" cor={colors.white}>{detalhe.cliente.nomeCompleto}</Txt>
              <Txt v="pequeno" cor="rgba(255,255,255,0.75)">{detalhe.roteiro}</Txt>
            </View>
          </View>
          <Selo tom={st.tom} icone={st.icone} texto={st.label} />
        </View>

        <Cartao style={{ gap: 10 }}>
          <Linha rotulo="Data" valor={dataBr(detalhe.data)} />
          <Linha rotulo="Horário" valor={detalhe.horario} />
          <Linha rotulo="Local" valor={detalhe.local} />
          <Linha rotulo="Pessoas" valor={String(detalhe.quantidade)} />
          <Divisor />
          <Linha destaque rotulo="Total" valor={formatBRL(detalhe.total)} cor={colors.orangeDark} />
        </Cartao>

        {statusAtual !== "PENDENTE" ? (
          <Aviso tipo={statusAtual === "CONFIRMADA" || statusAtual === "CONCLUIDA" ? "sucesso" : "info"} texto={`Reserva ${st.label.toLowerCase()}.`} />
        ) : null}

        {detalhe.descricao ? (
          <Secao titulo="Passeio">
            <Txt v="corpo" cor={colors.muted}>{detalhe.descricao}</Txt>
            <Txt v="pequeno">{detalhe.duracao} · até {detalhe.capacidade} pessoas · {detalhe.idioma}</Txt>
          </Secao>
        ) : null}

        {detalhe.incluso.length ? (
          <Secao titulo="Incluso">
            <View style={{ gap: 8 }}>
              {detalhe.incluso.map((item) => (
                <View key={item} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.green} />
                  <Txt v="corpo">{item}</Txt>
                </View>
              ))}
            </View>
          </Secao>
        ) : null}
      </Tela>
    );
  }

  return (
    <Tela abas>
      <View style={styles.topo}>
        <Txt v="h1">Reservas</Txt>
        {pendentes > 0 ? <Selo tom="laranja" texto={`${pendentes} pendente${pendentes > 1 ? "s" : ""}`} /> : null}
      </View>

      <View style={styles.resumo}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt v="mini" cor="rgba(255,255,255,0.7)">SEMANA</Txt>
          <Txt v="h1" cor={colors.white}>{resumo.totalReservas}</Txt>
          <Txt v="pequeno" cor="rgba(255,255,255,0.75)">{resumo.totalReservas === 1 ? "reserva" : "reservas"}</Txt>
        </View>
        <View style={styles.divisorVertical} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt v="mini" cor="rgba(255,255,255,0.7)">PREVISTO</Txt>
          <Txt v="h1" cor={colors.white}>{formatBRL(resumo.faturamentoPrevisto)}</Txt>
          <Txt v="pequeno" cor="rgba(255,255,255,0.75)">em aberto</Txt>
        </View>
      </View>

      {carregando ? <Carregando /> : null}

      {reservas.map((reserva) => {
        const st = STATUS_RESERVA[reserva.status];
        return (
          <Cartao key={reserva.id} style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", gap: 14 }}>
              <BlocoData iso={reserva.data} horario={reserva.horario} />
              <View style={{ flex: 1, gap: 5 }}>
                <Txt v="h3" numberOfLines={2}>{reserva.roteiro}</Txt>
                <Txt v="pequeno">{reserva.cliente.nomeCompleto} · {reserva.quantidade} {reserva.quantidade === 1 ? "pessoa" : "pessoas"}</Txt>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <Selo tom={st.tom} icone={st.icone} texto={st.label} />
                  <Txt v="h3" cor={colors.orangeDark}>{formatBRL(reserva.total)}</Txt>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Botao
                titulo="Detalhes"
                icone="document-text-outline"
                pequeno
                style={{ flex: 1 }}
                onPress={() =>
                  detalheReservaGuia(reserva.id)
                    .then((item) => {
                      setDetalhe(item);
                      setStatus(item.status);
                    })
                    .catch(() => undefined)
                }
              />
              <Botao
                titulo="Mensagem"
                icone="chatbubble-outline"
                variante="outline"
                pequeno
                style={{ flex: 1 }}
                onPress={() => abrirConversa(reserva.id).then((conversa) => navigation.navigate("Chat", { id: conversa.id })).catch(() => navigation.navigate("Chat"))}
              />
            </View>
          </Cartao>
        );
      })}

      {!carregando && reservas.length === 0 ? (
        <Vazio icone="calendar-outline" titulo="Sem reservas próximas" texto="Novos pedidos dos turistas aparecem aqui." />
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  hero: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: 18, gap: 14 },
  resumo: { flexDirection: "row", alignItems: "center", backgroundColor: colors.navy, borderRadius: radius.lg, padding: 18, gap: 16 },
  divisorVertical: { width: 1, alignSelf: "stretch", backgroundColor: "rgba(255,255,255,0.16)" },
});
