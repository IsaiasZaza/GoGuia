import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useAuth } from "../components/AuthContext";
import { Tela } from "../components/Tela";
import { Avatar, Aviso, Botao, Campo, Carregando, Cartao, Chip, Chips, Segmento, Selo, Txt, Vazio, type Icone, type Tom } from "../components/ui";
import { dataHoraCurta } from "../format";
import { getApiErrorMessage } from "../services/auth";
import {
  aprovarGuia,
  atualizarSaqueAdmin,
  criarCupomAdmin,
  definirAtivoAdmin,
  definirDestaqueAdmin,
  formatBRL,
  listarCuponsAdmin,
  listarDenunciasAdmin,
  listarGuiasAdmin,
  listarRoteirosAdmin,
  listarSaquesAdmin,
  recusarGuia,
  type CupomAdmin,
  type Denuncia,
  type GuiaAdmin,
  type RoteiroAdmin,
  type SaqueAdmin,
  type StatusAprovacao,
} from "../services/dominio";
import { colors } from "../theme";

type Aba = "guias" | "roteiros" | "saques" | "denuncias" | "cupons";

const ABAS: { id: Aba; label: string; icone: Icone }[] = [
  { id: "guias", label: "Guias", icone: "people-outline" },
  { id: "roteiros", label: "Roteiros", icone: "map-outline" },
  { id: "saques", label: "Saques", icone: "wallet-outline" },
  { id: "denuncias", label: "Denúncias", icone: "flag-outline" },
  { id: "cupons", label: "Cupons", icone: "pricetag-outline" },
];

const STATUS_SAQUE: Record<SaqueAdmin["status"], { tom: Tom; label: string }> = {
  CONCLUIDO: { tom: "verde", label: "Concluído" },
  PROCESSANDO: { tom: "azul", label: "Processando" },
  PENDENTE: { tom: "ambar", label: "Pendente" },
};

export function AdminScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [aba, setAba] = useState<Aba>("guias");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState<StatusAprovacao>("PENDENTE");
  const [guias, setGuias] = useState<GuiaAdmin[]>([]);
  const [roteiros, setRoteiros] = useState<RoteiroAdmin[]>([]);
  const [saques, setSaques] = useState<SaqueAdmin[]>([]);
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [cupons, setCupons] = useState<CupomAdmin[]>([]);
  const [codigo, setCodigo] = useState("");
  const [valorCupom, setValorCupom] = useState("10");
  const [tipoCupom, setTipoCupom] = useState<"PERCENTUAL" | "VALOR">("PERCENTUAL");

  useEffect(() => {
    if (!user) {
      navigation.navigate("Login");
      return;
    }
    if (user.tipo !== "ADMIN") navigation.navigate("Home");
  }, [user, navigation]);

  const carregar = () => {
    setErro(null);
    setCarregando(true);
    const falhou = (mensagem: string) => (error: unknown) => setErro(getApiErrorMessage(error, mensagem));
    const pedido =
      aba === "guias"
        ? listarGuiasAdmin(filtro).then((data) => setGuias(data.items))
        : aba === "roteiros"
          ? listarRoteirosAdmin().then((data) => setRoteiros(data.items))
          : aba === "saques"
            ? listarSaquesAdmin().then((data) => setSaques(data.items))
            : aba === "denuncias"
              ? listarDenunciasAdmin().then((data) => setDenuncias(data.items))
              : listarCuponsAdmin().then((data) => setCupons(data.items));
    pedido.catch(falhou("Não deu para carregar.")).finally(() => setCarregando(false));
  };

  useEffect(() => {
    if (user?.tipo === "ADMIN") carregar();
  }, [aba, filtro, user?.tipo]);

  return (
    <Tela abas>
      <Txt v="h1">Painel</Txt>

      <Chips>
        {ABAS.map((item) => (
          <Chip key={item.id} icone={item.icone} label={item.label} ativo={aba === item.id} onPress={() => setAba(item.id)} />
        ))}
      </Chips>

      {erro ? (
        <View style={{ gap: 10 }}>
          <Aviso tipo="erro" texto={erro} />
          <Botao titulo="Tentar de novo" icone="refresh" variante="outline" onPress={carregar} />
        </View>
      ) : null}

      {aba === "guias" ? (
        <Segmento<StatusAprovacao>
          valor={filtro}
          onChange={setFiltro}
          opcoes={[
            { id: "PENDENTE", label: "Pendentes" },
            { id: "APROVADO", label: "Aprovados" },
            { id: "RECUSADO", label: "Recusados" },
          ]}
        />
      ) : null}

      {carregando ? <Carregando /> : null}

      {!carregando && aba === "guias" && guias.map((guia) => (
        <Cartao key={guia.id} style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Avatar nome={guia.nomeCompleto} uri={guia.fotoUrl} tamanho={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="h3">{guia.nomeCompleto}</Txt>
              <Txt v="pequeno" numberOfLines={1}>{guia.email}{guia.cidade ? ` · ${guia.cidade}` : ""}</Txt>
            </View>
          </View>
          {guia.statusAprovacao === "PENDENTE" ? (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Botao
                titulo="Recusar"
                variante="outline"
                pequeno
                style={{ flex: 1 }}
                onPress={() => recusarGuia(guia.id).then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para recusar.")))}
              />
              <Botao
                titulo="Aprovar"
                icone="checkmark"
                pequeno
                style={{ flex: 1 }}
                onPress={() => aprovarGuia(guia.id).then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para aprovar.")))}
              />
            </View>
          ) : (
            <Selo tom={guia.statusAprovacao === "APROVADO" ? "verde" : "vermelho"} texto={guia.statusAprovacao === "APROVADO" ? "Aprovado" : "Recusado"} />
          )}
        </Cartao>
      ))}
      {!carregando && aba === "guias" && guias.length === 0 ? (
        <Vazio icone="people-outline" titulo="Nenhum guia aqui" texto="Novos cadastros aparecem nesta lista." />
      ) : null}

      {!carregando && aba === "roteiros" && roteiros.map((roteiro) => (
        <Cartao key={roteiro.id} style={{ gap: 10 }}>
          <View style={{ gap: 2 }}>
            <Txt v="h3">{roteiro.titulo}</Txt>
            <Txt v="pequeno">{roteiro.guia.nomeCompleto}</Txt>
          </View>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            {roteiro.destaque ? <Selo tom="laranja" icone="star" texto="Destaque" /> : null}
            {!roteiro.ativo ? <Selo tom="cinza" texto="Pausado" /> : null}
            {roteiro.denuncias > 0 ? <Selo tom="vermelho" icone="flag" texto={`${roteiro.denuncias} ${roteiro.denuncias === 1 ? "denúncia" : "denúncias"}`} /> : null}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Botao
              titulo={roteiro.destaque ? "Tirar destaque" : "Destacar"}
              icone={roteiro.destaque ? "star-outline" : "star"}
              variante={roteiro.destaque ? "outline" : "suave"}
              pequeno
              style={{ flex: 1 }}
              onPress={() => definirDestaqueAdmin(roteiro.id, !roteiro.destaque).then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para alterar.")))}
            />
            <Botao
              titulo={roteiro.ativo ? "Pausar" : "Ativar"}
              variante="outline"
              pequeno
              style={{ flex: 1 }}
              onPress={() => definirAtivoAdmin(roteiro.id, !roteiro.ativo).then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para alterar.")))}
            />
          </View>
        </Cartao>
      ))}
      {!carregando && aba === "roteiros" && roteiros.length === 0 ? <Vazio icone="map-outline" titulo="Nenhum roteiro" /> : null}

      {!carregando && aba === "saques" && saques.map((saque) => {
        const st = STATUS_SAQUE[saque.status];
        return (
          <Cartao key={saque.id} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt v="h3">{saque.guia.nomeCompleto}</Txt>
                <Txt v="pequeno">{saque.metodo === "PIX" ? "PIX" : "Conta"} · {dataHoraCurta(saque.criadoEm)}</Txt>
              </View>
              <Txt v="h3" cor={colors.orangeDark}>{formatBRL(saque.valor)}</Txt>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <Selo tom={st.tom} texto={st.label} />
              {saque.status === "PENDENTE" ? (
                <Botao titulo="Processar" variante="outline" pequeno onPress={() => atualizarSaqueAdmin(saque.id, "PROCESSANDO").then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para processar.")))} />
              ) : saque.status === "PROCESSANDO" ? (
                <Botao titulo="Concluir" variante="navy" pequeno onPress={() => atualizarSaqueAdmin(saque.id, "CONCLUIDO").then(carregar).catch((error) => setErro(getApiErrorMessage(error, "Não deu para concluir.")))} />
              ) : null}
            </View>
          </Cartao>
        );
      })}
      {!carregando && aba === "saques" && saques.length === 0 ? <Vazio icone="wallet-outline" titulo="Nenhum saque" /> : null}

      {!carregando && aba === "denuncias" && denuncias.map((item) => (
        <Cartao key={item.id} style={{ gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Txt v="h3">{item.roteiro}</Txt>
            <Txt v="pequeno">{item.autor} · {dataHoraCurta(item.criadoEm)}</Txt>
          </View>
          <Txt v="corpo" cor={colors.muted}>{item.motivo}</Txt>
          <Botao titulo="Ver roteiros" icone="arrow-forward" variante="outline" pequeno onPress={() => setAba("roteiros")} />
        </Cartao>
      ))}
      {!carregando && aba === "denuncias" && denuncias.length === 0 ? <Vazio icone="flag-outline" titulo="Sem denúncias" /> : null}

      {!carregando && aba === "cupons" ? (
        <View style={{ gap: 12 }}>
          <Cartao style={{ gap: 12 }}>
            <Txt v="h3">Novo cupom</Txt>
            <Campo label="Código" icone="pricetag-outline" value={codigo} onChangeText={(valor) => setCodigo(valor.toUpperCase())} autoCapitalize="characters" placeholder="EX: VERAO15" />
            <Segmento<"PERCENTUAL" | "VALOR">
              valor={tipoCupom}
              onChange={setTipoCupom}
              opcoes={[
                { id: "PERCENTUAL", label: "Percentual (%)" },
                { id: "VALOR", label: "Valor (R$)" },
              ]}
            />
            <Campo label={tipoCupom === "PERCENTUAL" ? "Desconto (%)" : "Desconto (R$)"} value={valorCupom} onChangeText={setValorCupom} keyboardType="decimal-pad" />
            <Botao
              titulo="Criar cupom"
              icone="add"
              disabled={!codigo.trim()}
              onPress={() =>
                criarCupomAdmin({ codigo: codigo.trim().toUpperCase(), tipo: tipoCupom, valor: Number(valorCupom) })
                  .then(() => {
                    setCodigo("");
                    carregar();
                  })
                  .catch((error) => setErro(getApiErrorMessage(error, "Não deu para criar o cupom.")))
              }
            />
          </Cartao>

          {cupons.map((cupom) => (
            <Cartao key={cupom.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <View style={{ gap: 2 }}>
                <Txt v="h3">{cupom.codigo}</Txt>
                <Txt v="pequeno">
                  {cupom.tipo === "PERCENTUAL" ? `${cupom.valor}% off` : `${formatBRL(cupom.valor)} off`}
                  {cupom.expiraEm ? ` · até ${dataHoraCurta(cupom.expiraEm)}` : ""}
                </Txt>
              </View>
              <Selo tom={cupom.ativo ? "verde" : "cinza"} texto={cupom.ativo ? "Ativo" : "Inativo"} />
            </Cartao>
          ))}
          {cupons.length === 0 ? <Vazio icone="pricetag-outline" titulo="Nenhum cupom" /> : null}
        </View>
      ) : null}
    </Tela>
  );
}
