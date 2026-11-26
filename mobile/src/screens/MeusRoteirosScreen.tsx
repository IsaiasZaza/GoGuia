import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { CATEGORIA, Imagem } from "../components/CartaoRoteiro";
import { Tela } from "../components/Tela";
import { Aviso, Botao, Campo, Carregando, Cartao, Chip, Folha, Info, Selo, Txt, Vazio } from "../components/ui";
import { useRequireLogin } from "../hooks/useRequireLogin";
import { getApiErrorMessage } from "../services/auth";
import {
  atualizarRoteiroGuia,
  criarRoteiroGuia,
  definirRoteiroAtivo,
  formatBRL,
  listarRoteirosGuia,
  obterPerfilGuia,
  type CategoriaRoteiro,
  type RoteiroGuia,
} from "../services/dominio";
import { colors } from "../theme";

const vazio = { titulo: "", descricao: "", local: "", categoria: "cultural" as CategoriaRoteiro, preco: "", duracao: "", capacidade: "5", incluso: "" };

export function MeusRoteirosScreen() {
  const navigation = useNavigation();
  const exigirLogin = useRequireLogin();
  const [criando, setCriando] = useState(false);
  const [form, setForm] = useState(vazio);
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [roteiros, setRoteiros] = useState<RoteiroGuia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [aprovado, setAprovado] = useState<boolean | null>(null);
  const [precoEdicao, setPrecoEdicao] = useState<{ id: string; titulo: string; valor: string } | null>(null);

  const carregar = (q?: string) => {
    setCarregando(true);
    listarRoteirosGuia(q)
      .then((data) => setRoteiros(data.items))
      .catch(() => setRoteiros([]))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregar(busca);
  }, [busca]);

  useEffect(() => {
    obterPerfilGuia().then((perfil) => setAprovado(perfil.aprovado)).catch(() => setAprovado(null));
  }, []);

  const abrirNovo = () => {
    const resultado = exigirLogin({ motivo: "Entre como guia para criar um roteiro.", voltarPara: "/meus-roteiros", tipos: ["GUIA"] });
    if (resultado === "tipo-invalido") return setAviso("Apenas contas de guia podem criar roteiros.");
    if (resultado === "ok") {
      setAviso(null);
      setErroForm(null);
      setCriando(true);
    }
  };

  const criar = async () => {
    setErroForm(null);
    if (!form.titulo.trim() || !form.local.trim()) return setErroForm("Informe título e cidade.");
    const preco = Number(form.preco.replace(",", "."));
    const capacidade = Number(form.capacidade);
    if (!Number.isFinite(preco) || preco <= 0) return setErroForm("Informe um preço válido.");
    if (!Number.isInteger(capacidade) || capacidade < 1) return setErroForm("Capacidade mínima: 1 pessoa.");
    setSalvando(true);
    try {
      await criarRoteiroGuia({
        titulo: form.titulo.trim(),
        descricao: form.descricao.trim(),
        local: form.local.trim(),
        categoria: form.categoria,
        preco,
        duracao: form.duracao.trim() || "2 h",
        capacidade,
        incluso: form.incluso.split("\n").map((item) => item.trim()).filter(Boolean),
      });
      setForm(vazio);
      setCriando(false);
      carregar(busca);
    } catch (error) {
      setErroForm(getApiErrorMessage(error, "Não deu para criar o roteiro."));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Tela abas>
      <View style={styles.topo}>
        <Txt v="h1">Roteiros</Txt>
        <Botao titulo="Novo" icone="add" pequeno disabled={aprovado === false} onPress={abrirNovo} />
      </View>

      {aprovado === false ? <Aviso tipo="info" texto="Conta em análise. Assim que aprovarem, você poderá publicar." /> : null}
      {aviso ? <Aviso tipo="erro" texto={aviso} /> : null}

      <Campo icone="search" value={busca} onChangeText={setBusca} placeholder="Buscar roteiro" />

      {carregando && roteiros.length === 0 ? <Carregando /> : null}

      {roteiros.map((roteiro) => {
        const cat = CATEGORIA[roteiro.categoria];
        return (
          <Cartao key={roteiro.id} style={[styles.card, !roteiro.ativo && { opacity: 0.65 }]}>
            <Imagem uri={roteiro.imageUrl} altura={140} />
            <View style={{ padding: 14, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                {cat ? <Selo tom="laranja" icone={cat.icone} texto={cat.label} /> : null}
                {!roteiro.ativo ? <Selo tom="cinza" icone="pause-circle-outline" texto="Pausado" /> : null}
              </View>
              <View style={{ gap: 4 }}>
                <Txt v="h3">{roteiro.titulo}</Txt>
                {roteiro.descricao ? <Txt v="pequeno" numberOfLines={2}>{roteiro.descricao}</Txt> : null}
              </View>
              <View style={{ flexDirection: "row", gap: 14, flexWrap: "wrap" }}>
                <Info icone="time-outline" texto={roteiro.duracao} />
                <Info icone="people-outline" texto={`Até ${roteiro.capacidade}`} />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginLeft: "auto" }}>
                  <Txt v="h3" cor={colors.orangeDark}>{formatBRL(roteiro.preco)}</Txt>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Botao
                  titulo="Agenda"
                  icone="calendar-outline"
                  variante="outline"
                  pequeno
                  style={{ flex: 1 }}
                  onPress={() => navigation.navigate("AgendaGuia", { id: roteiro.id })}
                />
                <Botao
                  titulo="Preço"
                  icone="pricetag-outline"
                  variante="outline"
                  pequeno
                  style={{ flex: 1 }}
                  onPress={() => setPrecoEdicao({ id: roteiro.id, titulo: roteiro.titulo, valor: String(roteiro.preco) })}
                />
                <Botao
                  titulo={roteiro.ativo ? "Pausar" : "Ativar"}
                  icone={roteiro.ativo ? "pause-outline" : "play-outline"}
                  variante={roteiro.ativo ? "outline" : "suave"}
                  pequeno
                  onPress={() => definirRoteiroAtivo(roteiro.id, !roteiro.ativo).then(() => carregar(busca)).catch(() => undefined)}
                />
              </View>
            </View>
          </Cartao>
        );
      })}

      {!carregando && roteiros.length === 0 ? (
        <Vazio
          icone="map-outline"
          titulo={busca ? "Nada encontrado" : "Sem roteiros ainda"}
          texto={aprovado === false ? "O botão libera assim que sua conta for aprovada." : "Crie seu primeiro passeio para aparecer no catálogo."}
          acao={aprovado !== false && !busca ? { titulo: "Criar roteiro", onPress: abrirNovo } : undefined}
        />
      ) : null}

      <Folha cheia visivel={criando} aoFechar={() => setCriando(false)} titulo="Novo roteiro">
        {erroForm ? <Aviso tipo="erro" texto={erroForm} /> : null}
        <Campo label="Título" icone="compass-outline" value={form.titulo} onChangeText={(titulo) => setForm({ ...form, titulo })} placeholder="Ex.: Bike no Eixo Monumental" />
        <Campo label="Cidade" icone="location-outline" value={form.local} onChangeText={(local) => setForm({ ...form, local })} placeholder="Ex.: Brasília / DF" />
        <View style={{ gap: 6 }}>
          <Txt v="rotulo">Categoria</Txt>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {(Object.keys(CATEGORIA) as CategoriaRoteiro[]).map((id) => (
              <Chip key={id} icone={CATEGORIA[id].icone} label={CATEGORIA[id].label} ativo={form.categoria === id} onPress={() => setForm({ ...form, categoria: id })} />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Campo label="Preço (R$)" value={form.preco} onChangeText={(preco) => setForm({ ...form, preco })} keyboardType="decimal-pad" placeholder="120" />
          </View>
          <View style={{ flex: 1 }}>
            <Campo label="Duração" value={form.duracao} onChangeText={(duracao) => setForm({ ...form, duracao })} placeholder="3 h" />
          </View>
        </View>
        <Campo label="Máximo de pessoas" icone="people-outline" value={form.capacidade} onChangeText={(capacidade) => setForm({ ...form, capacidade })} keyboardType="number-pad" />
        <Campo label="Descrição" value={form.descricao} onChangeText={(descricao) => setForm({ ...form, descricao })} multiline placeholder="Conte o que torna o passeio especial" />
        <Campo label="Incluso" value={form.incluso} onChangeText={(incluso) => setForm({ ...form, incluso })} multiline placeholder="Um item por linha (ex.: Água, Capacete)" />
        <Botao titulo="Publicar roteiro" icone="checkmark" carregando={salvando} onPress={criar} />
      </Folha>

      <Folha visivel={Boolean(precoEdicao)} aoFechar={() => setPrecoEdicao(null)} titulo="Alterar preço">
        {precoEdicao ? <Txt v="pequeno">{precoEdicao.titulo}</Txt> : null}
        <Campo
          label="Valor por pessoa (R$)"
          icone="pricetag-outline"
          value={precoEdicao?.valor || ""}
          onChangeText={(valor) => setPrecoEdicao((atual) => (atual ? { ...atual, valor } : atual))}
          keyboardType="decimal-pad"
        />
        <Botao
          titulo="Salvar preço"
          icone="checkmark"
          onPress={() => {
            if (!precoEdicao) return;
            const preco = Number(precoEdicao.valor.replace(",", "."));
            if (!Number.isFinite(preco) || preco <= 0) return;
            atualizarRoteiroGuia(precoEdicao.id, { preco }).then(() => carregar(busca)).finally(() => setPrecoEdicao(null));
          }}
        />
      </Folha>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  card: { padding: 0, overflow: "hidden" },
});
