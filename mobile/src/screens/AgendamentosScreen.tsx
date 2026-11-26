import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { BlocoData } from "../components/CartaoRoteiro";
import { ATIVAS, STATUS_RESERVA } from "../components/status";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Carregando, Cartao, Segmento, Selo, Txt, Vazio } from "../components/ui";
import { getApiErrorMessage } from "../services/auth";
import { abrirConversa, formatBRL, listarReservasTurista, type ReservaTuristaItem } from "../services/dominio";

export function AgendamentosScreen() {
  const navigation = useNavigation();
  const [items, setItems] = useState<ReservaTuristaItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aba, setAba] = useState<"proximas" | "anteriores">("proximas");

  useEffect(() => {
    listarReservasTurista()
      .then((data) => setItems(data.items))
      .catch((error) => setErro(getApiErrorMessage(error, "Não deu para carregar suas reservas.")))
      .finally(() => setCarregando(false));
  }, []);

  const proximas = items.filter((item) => ATIVAS.includes(item.status));
  const anteriores = items.filter((item) => !ATIVAS.includes(item.status));
  const lista = aba === "proximas" ? proximas : anteriores;

  return (
    <Tela abas>
      <Txt v="h1">Reservas</Txt>
      <Segmento
        valor={aba}
        onChange={setAba}
        opcoes={[
          { id: "proximas", label: "Próximas", contador: proximas.length },
          { id: "anteriores", label: "Anteriores" },
        ]}
      />
      {erro ? <Aviso tipo="erro" texto={erro} /> : null}
      {carregando ? <Carregando /> : null}
      {lista.map((reserva) => {
        const st = STATUS_RESERVA[reserva.status];
        return (
          <Cartao key={reserva.id} style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", gap: 14 }}>
              <BlocoData iso={reserva.data} horario={reserva.horario} />
              <View style={{ flex: 1, gap: 6 }}>
                <Txt v="h3" numberOfLines={2}>{reserva.roteiro}</Txt>
                <Txt v="pequeno">{reserva.quantidade} {reserva.quantidade === 1 ? "pessoa" : "pessoas"} · {formatBRL(reserva.total)}</Txt>
                <Selo tom={st.tom} icone={st.icone} texto={st.label} />
              </View>
            </View>
            {reserva.status === "AGUARDANDO_PAGAMENTO" ? (
              <Botao titulo="Pagar agora" icone="qr-code-outline" pequeno onPress={() => navigation.navigate("Pagamento", { id: reserva.id })} />
            ) : null}
            {reserva.status === "CONFIRMADA" || reserva.status === "PENDENTE" || reserva.guiaId ? (
              <View style={{ flexDirection: "row", gap: 8 }}>
                {reserva.status === "CONFIRMADA" || reserva.status === "PENDENTE" ? (
                  <Botao
                    titulo="Mensagem"
                    icone="chatbubble-outline"
                    variante="outline"
                    pequeno
                    style={{ flex: 1 }}
                    onPress={() => abrirConversa(reserva.id).then((conversa) => navigation.navigate("Chat", { id: conversa.id })).catch(() => navigation.navigate("Chat"))}
                  />
                ) : null}
                {reserva.guiaId ? (
                  <Botao titulo="Guia" icone="person-outline" variante="outline" pequeno style={{ flex: 1 }} onPress={() => navigation.navigate("PerfilGuia", { id: reserva.guiaId! })} />
                ) : null}
              </View>
            ) : null}
          </Cartao>
        );
      })}
      {!carregando && lista.length === 0 && !erro ? (
        <Vazio
          icone="calendar-outline"
          titulo={aba === "proximas" ? "Nenhum passeio marcado" : "Nada por aqui ainda"}
          texto={aba === "proximas" ? "Escolha um passeio e reserve em poucos toques." : "Seus passeios concluídos aparecem aqui."}
          acao={aba === "proximas" ? { titulo: "Explorar passeios", onPress: () => navigation.navigate("Roteiros") } : undefined}
        />
      ) : null}
    </Tela>
  );
}
