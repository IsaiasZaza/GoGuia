import { useEffect, useState } from "react";
import { View } from "react-native";
import { BlocoData } from "../components/CartaoRoteiro";
import { STATUS_RESERVA } from "../components/status";
import { Tela } from "../components/Tela";
import { Campo, Carregando, Cartao, Selo, Txt, Vazio } from "../components/ui";
import { formatBRL, listarReservasGuia, type ReservaGuiaItem } from "../services/dominio";
import { colors } from "../theme";

export function HistoricoScreen() {
  const [busca, setBusca] = useState("");
  const [items, setItems] = useState<ReservaGuiaItem[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    listarReservasGuia("historico")
      .then((data) => setItems(data.items))
      .catch(() => setItems([]))
      .finally(() => setCarregando(false));
  }, []);

  const filtrados = items.filter(
    (item) =>
      item.cliente.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
      item.roteiro.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <Tela titulo="Histórico">
      <Campo icone="search" value={busca} onChangeText={setBusca} placeholder="Cliente ou passeio" />
      {carregando ? <Carregando /> : null}
      {filtrados.map((item) => {
        const st = STATUS_RESERVA[item.status];
        return (
          <Cartao key={item.id} style={{ flexDirection: "row", gap: 14 }}>
            <BlocoData iso={item.data} horario={item.horario} />
            <View style={{ flex: 1, gap: 5 }}>
              <Txt v="h3" numberOfLines={1}>{item.roteiro}</Txt>
              <Txt v="pequeno">{item.cliente.nomeCompleto} · {item.quantidade} {item.quantidade === 1 ? "pessoa" : "pessoas"}</Txt>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <Selo tom={st.tom} icone={st.icone} texto={st.label} />
                <Txt v="forte" cor={colors.navy}>{formatBRL(item.total)}</Txt>
              </View>
            </View>
          </Cartao>
        );
      })}
      {!carregando && filtrados.length === 0 ? (
        <Vazio
          icone="time-outline"
          titulo={busca ? "Nada encontrado" : "Histórico vazio"}
          texto="Passeios concluídos e cancelados aparecem aqui."
        />
      ) : null}
    </Tela>
  );
}
