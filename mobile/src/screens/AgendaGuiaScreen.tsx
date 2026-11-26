import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo, Cartao, Secao, Txt, Vazio } from "../components/ui";
import { dataIsoBr } from "../format";
import type { RootStackParamList } from "../navigation/types";
import { getApiErrorMessage } from "../services/auth";
import { obterAgenda, salvarAgenda, type AgendaRoteiro } from "../services/dominio";
import { colors, fonts, radius, shadow } from "../theme";

const DIAS = [
  { id: 1, label: "Seg" },
  { id: 2, label: "Ter" },
  { id: 3, label: "Qua" },
  { id: 4, label: "Qui" },
  { id: 5, label: "Sex" },
  { id: 6, label: "Sáb" },
  { id: 0, label: "Dom" },
];

const vazia: AgendaRoteiro = { diasSemana: [1, 2, 3, 4, 5], horarios: ["09:00"], datasBloqueadas: [] };

export function AgendaGuiaScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "AgendaGuia">>();
  const roteiroId = route.params?.id || "";
  const [agenda, setAgenda] = useState<AgendaRoteiro>(vazia);
  const [horarioNovo, setHorarioNovo] = useState("14:00");
  const [dataNova, setDataNova] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!roteiroId) return;
    obterAgenda(roteiroId).then(setAgenda).catch(() => setAgenda(vazia));
  }, [roteiroId]);

  if (!roteiroId) {
    return (
      <Tela titulo="Agenda">
        <Vazio
          icone="calendar-outline"
          titulo="Escolha um roteiro"
          texto="Abra a agenda pela sua lista de roteiros."
          acao={{ titulo: "Ver roteiros", onPress: () => navigation.navigate("MeusRoteiros") }}
        />
      </Tela>
    );
  }

  const salvar = () => {
    setSalvando(true);
    setErro(null);
    setOk(null);
    salvarAgenda(roteiroId, agenda)
      .then((salva) => {
        setAgenda(salva);
        setOk("Agenda atualizada.");
      })
      .catch((error) => setErro(getApiErrorMessage(error, "Não deu para salvar a agenda.")))
      .finally(() => setSalvando(false));
  };

  const adicionarHorario = () => {
    if (!/^\d{2}:\d{2}$/.test(horarioNovo.trim())) {
      setErro("Use o formato HH:mm (ex.: 14:00).");
      return;
    }
    const limpo = horarioNovo.trim();
    setErro(null);
    setAgenda((atual) => (atual.horarios.includes(limpo) ? atual : { ...atual, horarios: [...atual.horarios, limpo].sort() }));
  };

  const bloquearData = () => {
    const limpa = dataNova.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(limpa)) {
      setErro("Use o formato AAAA-MM-DD (ex.: 2026-12-25).");
      return;
    }
    setErro(null);
    setAgenda((atual) => (atual.datasBloqueadas.includes(limpa) ? atual : { ...atual, datasBloqueadas: [...atual.datasBloqueadas, limpa].sort() }));
    setDataNova("");
  };

  return (
    <Tela
      titulo="Agenda"
      rodape={<Botao titulo="Salvar agenda" icone="checkmark" carregando={salvando} onPress={salvar} />}
    >
      {erro ? <Aviso tipo="erro" texto={erro} /> : null}
      {ok ? <Aviso tipo="sucesso" texto={ok} /> : null}

      <Secao titulo="Dias da semana">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {DIAS.map((dia) => {
            const ativo = agenda.diasSemana.includes(dia.id);
            return (
              <Pressable
                key={dia.id}
                onPress={() =>
                  setAgenda((atual) => ({
                    ...atual,
                    diasSemana: atual.diasSemana.includes(dia.id) ? atual.diasSemana.filter((item) => item !== dia.id) : [...atual.diasSemana, dia.id],
                  }))
                }
                style={[styles.dia, ativo && styles.diaAtivo]}
              >
                <Text style={[styles.diaTxt, ativo && { color: colors.white }]}>{dia.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Secao>

      <Secao titulo="Horários de saída">
        <Cartao style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {agenda.horarios.length === 0 ? <Txt v="pequeno">Nenhum horário configurado.</Txt> : null}
            {agenda.horarios.map((horario) => (
              <Pressable
                key={horario}
                onPress={() => setAgenda((atual) => ({ ...atual, horarios: atual.horarios.filter((item) => item !== horario) }))}
                style={styles.tag}
              >
                <Ionicons name="time-outline" size={14} color={colors.white} />
                <Text style={styles.tagTxt}>{horario}</Text>
                <Ionicons name="close" size={14} color="rgba(255,255,255,0.8)" />
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <Campo icone="time-outline" value={horarioNovo} onChangeText={setHorarioNovo} placeholder="14:00" />
            </View>
            <Botao titulo="Adicionar" variante="suave" onPress={adicionarHorario} style={{ minHeight: 52 }} />
          </View>
        </Cartao>
      </Secao>

      <Secao titulo="Datas bloqueadas">
        <Cartao style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {agenda.datasBloqueadas.length === 0 ? <Txt v="pequeno">Nenhuma data bloqueada.</Txt> : null}
            {agenda.datasBloqueadas.map((data) => (
              <Pressable
                key={data}
                onPress={() => setAgenda((atual) => ({ ...atual, datasBloqueadas: atual.datasBloqueadas.filter((item) => item !== data) }))}
                style={styles.tagVermelha}
              >
                <Text style={styles.tagVermelhaTxt}>{dataIsoBr(data)}</Text>
                <Ionicons name="close" size={14} color={colors.red} />
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <Campo icone="calendar-outline" value={dataNova} onChangeText={setDataNova} placeholder="2026-12-25" />
            </View>
            <Botao titulo="Bloquear" variante="outline" onPress={bloquearData} style={{ minHeight: 52 }} />
          </View>
        </Cartao>
      </Secao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  dia: { minWidth: 52, height: 44, borderRadius: radius.md, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, ...shadow },
  diaAtivo: { backgroundColor: colors.orange },
  diaTxt: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  tag: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.navy, borderRadius: radius.pill, paddingHorizontal: 12, height: 34 },
  tagTxt: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
  tagVermelha: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.redBg, borderRadius: radius.pill, paddingHorizontal: 12, height: 34 },
  tagVermelhaTxt: { fontFamily: fonts.bold, fontSize: 13, color: colors.red },
});
