import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo, Cartao, Divisor, Linha, Secao, Selo, Txt, Vazio, type Icone, type Tom } from "../components/ui";
import { dataBr } from "../format";
import { getApiErrorMessage } from "../services/auth";
import { carteiraGuia, formatBRL, listarSaques, solicitarSaque, type CarteiraGuia, type MetodoSaque, type Saque } from "../services/dominio";
import { colors, radius, shadow } from "../theme";

const STATUS_SAQUE: Record<Saque["status"], { tom: Tom; icone: Icone; label: string }> = {
  CONCLUIDO: { tom: "verde", icone: "checkmark-circle", label: "Concluído" },
  PROCESSANDO: { tom: "azul", icone: "sync-outline", label: "Processando" },
  PENDENTE: { tom: "ambar", icone: "time-outline", label: "Pendente" },
};

export function CarteiraGuiaScreen() {
  const [metodo, setMetodo] = useState<MetodoSaque>("PIX");
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [dados, setDados] = useState<CarteiraGuia>({
    saldoDisponivel: 0,
    saldoPendente: 0,
    ganhosMes: 0,
    acumulado: 0,
    taxasPlataforma: 0,
    liquido: 0,
    proximoPagamento: null,
  });
  const [saques, setSaques] = useState<Saque[]>([]);

  const carregar = () => {
    carteiraGuia().then(setDados).catch(() => undefined);
    listarSaques().then((data) => setSaques(data.items)).catch(() => setSaques([]));
  };

  useEffect(() => {
    carregar();
  }, []);

  const pedir = () => {
    setErro(null);
    setOk(null);
    const numero = Number(valor.replace(",", "."));
    if (!Number.isFinite(numero) || numero <= 0) {
      setErro("Informe um valor válido.");
      return;
    }
    setSalvando(true);
    solicitarSaque(numero, metodo)
      .then(() => {
        setValor("");
        setOk("Saque solicitado.");
        carregar();
      })
      .catch((error) => setErro(getApiErrorMessage(error, "Não deu para solicitar o saque.")))
      .finally(() => setSalvando(false));
  };

  return (
    <Tela abas>
      <Txt v="h1">Carteira</Txt>

      <View style={styles.hero}>
        <Txt v="mini" cor="rgba(255,255,255,0.8)">DISPONÍVEL PARA SAQUE</Txt>
        <Txt v="display" cor={colors.white}>{formatBRL(dados.saldoDisponivel)}</Txt>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
          <Txt v="pequeno" cor="rgba(255,255,255,0.85)">Pendente: {formatBRL(dados.saldoPendente)}</Txt>
          {dados.proximoPagamento ? <Txt v="mini" cor="rgba(255,255,255,0.85)">Próx.: {dataBr(dados.proximoPagamento)}</Txt> : null}
        </View>
      </View>

      <View style={styles.grade}>
        <Metrica rotulo="No mês" valor={formatBRL(dados.ganhosMes)} icone="trending-up-outline" />
        <Metrica rotulo="Acumulado" valor={formatBRL(dados.acumulado)} icone="cash-outline" />
      </View>

      <Cartao style={{ gap: 10 }}>
        <Linha rotulo="Taxas da plataforma" valor={formatBRL(dados.taxasPlataforma)} />
        <Divisor />
        <Linha destaque rotulo="Líquido" valor={formatBRL(dados.liquido)} cor={colors.green} />
      </Cartao>

      <Secao titulo="Sacar">
        <Cartao style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Txt v="rotulo">Valor</Txt>
            {dados.saldoDisponivel > 0 ? (
              <Pressable onPress={() => setValor(String(dados.saldoDisponivel))} hitSlop={8}>
                <Txt v="rotulo" cor={colors.orange}>Usar tudo ({formatBRL(dados.saldoDisponivel)})</Txt>
              </Pressable>
            ) : null}
          </View>
          <Campo icone="cash-outline" value={valor} onChangeText={setValor} keyboardType="decimal-pad" placeholder="0,00" />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <OpcaoMetodo icone="qr-code-outline" titulo="PIX" ativo={metodo === "PIX"} onPress={() => setMetodo("PIX")} />
            <OpcaoMetodo icone="business-outline" titulo="Conta" ativo={metodo === "CONTA_BANCARIA"} onPress={() => setMetodo("CONTA_BANCARIA")} />
          </View>
          {erro ? <Aviso tipo="erro" texto={erro} /> : null}
          {ok ? <Aviso tipo="sucesso" texto={ok} /> : null}
          <Botao titulo="Solicitar saque" icone="arrow-up-circle-outline" carregando={salvando} onPress={pedir} />
        </Cartao>
      </Secao>

      <Secao titulo="Saques">
        {saques.length === 0 ? (
          <Vazio icone="wallet-outline" titulo="Nenhum saque ainda" texto="Seus pedidos aparecem aqui." />
        ) : null}
        {saques.map((item) => {
          const st = STATUS_SAQUE[item.status];
          return (
            <Cartao key={item.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <View style={{ gap: 3 }}>
                <Txt v="h3">{formatBRL(item.valor)}</Txt>
                <Txt v="pequeno">{item.metodo === "PIX" ? "PIX" : "Conta bancária"} · {dataBr(item.criadoEm)}</Txt>
              </View>
              <Selo tom={st.tom} icone={st.icone} texto={st.label} />
            </Cartao>
          );
        })}
      </Secao>
    </Tela>
  );
}

function Metrica({ rotulo, valor, icone }: { rotulo: string; valor: string; icone: Icone }) {
  return (
    <Cartao style={{ flex: 1, gap: 6 }}>
      <Ionicons name={icone} size={18} color={colors.orange} />
      <Txt v="pequeno">{rotulo}</Txt>
      <Txt v="h3">{valor}</Txt>
    </Cartao>
  );
}

function OpcaoMetodo({ icone, titulo, ativo, onPress }: { icone: Icone; titulo: string; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.metodo, ativo && styles.metodoAtivo]}>
      <Ionicons name={icone} size={18} color={ativo ? colors.orange : colors.navy} />
      <Txt v="forte" cor={ativo ? colors.orangeDark : colors.text}>{titulo}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.orange, borderRadius: radius.lg, padding: 20, gap: 4, ...shadow },
  grade: { flexDirection: "row", gap: 10 },
  metodo: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 46, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  metodoAtivo: { borderColor: colors.orange, backgroundColor: colors.orangeSoft },
});
