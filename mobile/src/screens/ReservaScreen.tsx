import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Imagem } from "../components/CartaoRoteiro";
import { Mapa } from "../components/Mapa";
import { Nota } from "../components/Stars";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo, Carregando, Cartao, Chip, Secao, Segmento, Stepper, Txt, Vazio } from "../components/ui";
import { partesData, proximosDias } from "../format";
import { useRequireLogin } from "../hooks/useRequireLogin";
import type { RootStackParamList } from "../navigation/types";
import { getApiErrorMessage } from "../services/auth";
import { criarReserva, detalheRoteiro, disponibilidadeRoteiro, formatBRL, type HorarioDisponivel, type RoteiroDetalhe } from "../services/dominio";
import { colors, fonts, radius, shadow } from "../theme";

export function ReservaScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "Reserva">>();
  const id = route.params.id;
  const exigirLogin = useRequireLogin();
  const dias = useMemo(() => proximosDias(30), []);
  const [roteiro, setRoteiro] = useState<RoteiroDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [data, setData] = useState(dias[0]);
  const [slots, setSlots] = useState<HorarioDisponivel[] | null>(null);
  const [buscandoSlots, setBuscandoSlots] = useState(false);
  const [agendaIndisponivel, setAgendaIndisponivel] = useState(false);
  const [horario, setHorario] = useState("09:00");
  const [quantidade, setQuantidade] = useState(1);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aba, setAba] = useState<"roteiro" | "mapa">("roteiro");

  useEffect(() => {
    detalheRoteiro(id).then(setRoteiro).catch(() => setRoteiro(null)).finally(() => setCarregando(false));
  }, [id]);

  useEffect(() => {
    if (!data) return;
    setBuscandoSlots(true);
    disponibilidadeRoteiro(id, data)
      .then((resposta) => {
        setAgendaIndisponivel(false);
        setSlots(resposta.horarios);
        setHorario(resposta.horarios[0]?.horario || "");
        setQuantidade(1);
        setErro(null);
      })
      .catch((error) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 404) {
          setAgendaIndisponivel(true);
          setSlots(null);
          setHorario("09:00");
          setErro(null);
          return;
        }
        setAgendaIndisponivel(false);
        setSlots([]);
        setHorario("");
        setErro(getApiErrorMessage(error, "Não deu para ver os horários."));
      })
      .finally(() => setBuscandoSlots(false));
  }, [id, data]);

  const vagas = slots?.find((slot) => slot.horario === horario)?.vagas ?? roteiro?.capacidade ?? 1;
  const maximo = Math.max(1, vagas);
  const total = (roteiro?.preco ?? 0) * quantidade;

  const reservar = async () => {
    const resultado = exigirLogin({ motivo: "Entre para reservar este passeio.", voltarPara: `/home/tela-avaliacao/detalhes?id=${id}`, tipos: ["TURISTA"] });
    if (resultado === "tipo-invalido") {
      setErro("Reservas são só para contas de turista.");
      return;
    }
    if (resultado !== "ok") return;
    if (!horario) {
      setErro("Escolha um horário.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      const reserva = await criarReserva({ roteiroId: id, data, horario, quantidade });
      navigation.navigate("Pagamento", { id: reserva.id });
    } catch (error) {
      setErro(getApiErrorMessage(error, "Não deu para reservar."));
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) return <Tela titulo="Reservar"><Carregando /></Tela>;
  if (!roteiro) {
    return (
      <Tela titulo="Reservar">
        <Vazio icone="map-outline" titulo="Passeio indisponível" acao={{ titulo: "Ver passeios", onPress: () => navigation.navigate("Roteiros") }} />
      </Tela>
    );
  }

  return (
    <Tela
      titulo="Reservar"
      rodape={
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt v="pequeno">{quantidade} {quantidade === 1 ? "pessoa" : "pessoas"}</Txt>
            <Txt v="h2">{formatBRL(total)}</Txt>
          </View>
          <Botao titulo="Continuar" icone="arrow-forward" carregando={salvando} disabled={!agendaIndisponivel && !horario} onPress={reservar} style={{ paddingHorizontal: 28 }} />
        </View>
      }
    >
      <Cartao style={{ flexDirection: "row", gap: 12, padding: 10, alignItems: "center" }}>
        <View style={{ width: 76 }}><Imagem uri={roteiro.imageUrl} altura={76} raio={14} /></View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt v="h3" numberOfLines={2}>{roteiro.titulo}</Txt>
          <Nota nota={roteiro.notaMedia} total={roteiro.totalAvaliacoes} />
          <Txt v="pequeno">{formatBRL(roteiro.preco)} / pessoa</Txt>
        </View>
      </Cartao>

      <Secao titulo="Quando?">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {dias.map((dia) => {
            const p = partesData(dia);
            const ativo = dia === data;
            return (
              <Pressable key={dia} onPress={() => setData(dia)} style={[styles.dia, ativo && styles.diaAtivo]} accessibilityState={{ selected: ativo }}>
                <Text style={[styles.diaSemana, ativo && { color: "rgba(255,255,255,0.8)" }]}>{p.semana}</Text>
                <Text style={[styles.diaNumero, ativo && { color: colors.white }]}>{p.dia}</Text>
                <Text style={[styles.diaSemana, ativo && { color: "rgba(255,255,255,0.8)" }]}>{p.mes}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Secao>

      <Secao titulo="Horário">
        {buscandoSlots ? (
          <Txt v="pequeno">Buscando horários…</Txt>
        ) : agendaIndisponivel ? (
          <Campo icone="time-outline" value={horario} onChangeText={setHorario} placeholder="09:00" dica="Agenda aberta: combine o horário com o guia." />
        ) : slots && slots.length === 0 ? (
          <View style={styles.semVaga}>
            <Ionicons name="calendar-clear-outline" size={18} color={colors.amber} />
            <Txt v="forte" cor={colors.amber} style={{ fontSize: 14 }}>Sem saídas nesse dia. Escolha outra data.</Txt>
          </View>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(slots ?? []).map((slot) => (
              <Chip
                key={slot.horario}
                icone="time-outline"
                label={`${slot.horario} · ${slot.vagas} vagas`}
                ativo={horario === slot.horario}
                onPress={() => {
                  setHorario(slot.horario);
                  setQuantidade(1);
                }}
              />
            ))}
          </View>
        )}
      </Secao>

      <Cartao style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View>
          <Txt v="h3">Pessoas</Txt>
          <Txt v="pequeno">{agendaIndisponivel ? `Máx. ${maximo}` : `${vagas} vagas livres`}</Txt>
        </View>
        <Stepper valor={quantidade} max={maximo} onChange={setQuantidade} />
      </Cartao>

      {erro ? <Aviso tipo="erro" texto={erro} /> : null}

      <Segmento
        valor={aba}
        onChange={setAba}
        opcoes={[
          { id: "roteiro", label: "Paradas" },
          { id: "mapa", label: "Mapa" },
        ]}
      />
      {aba === "roteiro" ? (
        <Cartao style={{ gap: 0 }}>
          {(roteiro.paradas ?? []).length === 0 ? <Txt v="pequeno">O guia combina o trajeto com você.</Txt> : null}
          {(roteiro.paradas ?? []).map((parada, indice, lista) => (
            <View key={parada.nome} style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ alignItems: "center" }}>
                <View style={[styles.ponto, indice === 0 && { backgroundColor: colors.orange }]} />
                {indice < lista.length - 1 ? <View style={styles.trilha} /> : null}
              </View>
              <View style={{ paddingBottom: indice < lista.length - 1 ? 18 : 0, marginTop: -3 }}>
                <Txt v="forte">{parada.nome}</Txt>
                <Txt v="mini">{indice === 0 ? "Encontro" : indice === lista.length - 1 ? "Final" : `Parada ${indice}`}</Txt>
              </View>
            </View>
          ))}
        </Cartao>
      ) : (
        <Mapa paradas={roteiro.paradas} />
      )}
      <Txt v="pequeno" style={{ textAlign: "center" }}>Você só paga na próxima etapa.</Txt>
    </Tela>
  );
}

const styles = StyleSheet.create({
  dia: { width: 62, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.white, alignItems: "center", gap: 2, ...shadow },
  diaAtivo: { backgroundColor: colors.navy },
  diaSemana: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted, textTransform: "capitalize" },
  diaNumero: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.text },
  semVaga: { flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: colors.amberBg, borderRadius: radius.md, padding: 12 },
  ponto: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.navy, marginTop: 2 },
  trilha: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 2 },
});
