import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../components/AuthContext";
import { BotaoFavorito, CATEGORIA, Imagem } from "../components/CartaoRoteiro";
import { Estrelas, Nota, formatarNota, rotuloNota } from "../components/Stars";
import { Tela } from "../components/Tela";
import { Aviso, Avatar, Botao, BotaoIcone, Campo, Carregando, Cartao, Folha, Secao, Segmento, Selo, Txt, Vazio, type Icone } from "../components/ui";
import { dataBr } from "../format";
import { useRequireLogin } from "../hooks/useRequireLogin";
import type { RootStackParamList } from "../navigation/types";
import { getApiErrorMessage } from "../services/auth";
import {
  avaliacoesRoteiro,
  denunciarRoteiro,
  desfavoritar,
  detalheRoteiro,
  favoritar,
  formatBRL,
  listarFavoritos,
  type AvaliacoesRoteiro,
  type RoteiroDetalhe,
} from "../services/dominio";
import { colors, radius, shadow } from "../theme";

type Ordem = "recentes" | "melhores" | "piores";

export function DetalheRoteiroScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "DetalheRoteiro">>();
  const id = route.params.id;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const exigirLogin = useRequireLogin();
  const [roteiro, setRoteiro] = useState<RoteiroDetalhe | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<AvaliacoesRoteiro | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [favorito, setFavorito] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "sucesso" | "info" | "erro"; texto: string } | null>(null);
  const [denuncia, setDenuncia] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [filtroNota, setFiltroNota] = useState<number | null>(null);
  const [ordem, setOrdem] = useState<Ordem>("recentes");

  useEffect(() => {
    detalheRoteiro(id)
      .then(setRoteiro)
      .catch(() => setRoteiro(null))
      .finally(() => setCarregando(false));
    avaliacoesRoteiro(id).then(setAvaliacoes).catch(() => setAvaliacoes(null));
  }, [id]);

  useEffect(() => {
    if (user?.tipo !== "TURISTA") return;
    listarFavoritos()
      .then((res) => setFavorito(res.items.some((fav) => fav.roteiroId === id)))
      .catch(() => undefined);
  }, [id, user]);

  const nota = avaliacoes?.notaMedia ?? roteiro?.notaMedia ?? 0;
  const total = avaliacoes?.total ?? roteiro?.totalAvaliacoes ?? 0;
  const comentarios = useMemo(() => {
    const lista = filtroNota ? (avaliacoes?.comentarios ?? []).filter((item) => item.nota === filtroNota) : [...(avaliacoes?.comentarios ?? [])];
    if (ordem === "melhores") lista.sort((a, b) => b.nota - a.nota);
    if (ordem === "piores") lista.sort((a, b) => a.nota - b.nota);
    if (ordem === "recentes") lista.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    return lista;
  }, [avaliacoes, filtroNota, ordem]);

  const alternarFavorito = () => {
    const resultado = exigirLogin({ motivo: "Entre para salvar este passeio.", tipos: ["TURISTA"], voltarPara: `/home/tela-avaliacao?id=${id}` });
    if (resultado === "tipo-invalido") setAviso({ tipo: "info", texto: "Favoritos são só para contas de turista." });
    if (resultado !== "ok") return;
    const proximo = !favorito;
    setFavorito(proximo);
    const acao = proximo ? favoritar(id) : desfavoritar(id);
    acao.catch(() => setFavorito(!proximo));
  };

  const reservar = () => {
    const resultado = exigirLogin({ motivo: "Entre para reservar este passeio.", voltarPara: `/home/tela-avaliacao/detalhes?id=${id}`, tipos: ["TURISTA"] });
    if (resultado === "tipo-invalido") {
      setAviso({ tipo: "info", texto: "Reservas são só para contas de turista." });
      return;
    }
    if (resultado === "ok") navigation.navigate("Reserva", { id });
  };

  const enviarDenuncia = () => {
    if (!motivo.trim()) return;
    setEnviando(true);
    denunciarRoteiro(id, motivo.trim())
      .then(() => {
        setAviso({ tipo: "sucesso", texto: "Denúncia enviada. Obrigado por avisar." });
        setDenuncia(false);
        setMotivo("");
      })
      .catch((error) => setAviso({ tipo: "erro", texto: getApiErrorMessage(error, "Não deu para enviar a denúncia.") }))
      .finally(() => setEnviando(false));
  };

  if (carregando) return <Tela titulo=""><Carregando /></Tela>;
  if (!roteiro) {
    return (
      <Tela titulo="">
        <Vazio icone="map-outline" titulo="Passeio indisponível" texto="Ele pode ter saído do ar." acao={{ titulo: "Ver outros passeios", onPress: () => navigation.navigate("Roteiros") }} />
      </Tela>
    );
  }

  const linhas = (avaliacoes?.distribuicao ?? []).map((item, indice) => ({
    ...item,
    estrelas: 5 - indice,
    percentual: total > 0 ? Math.round((item.quantidade / total) * 100) : 0,
  }));
  const cat = CATEGORIA[roteiro.categoria];
  const fatos: { icone: Icone; valor: string; rotulo: string }[] = [
    { icone: "time-outline", valor: roteiro.duracao || "—", rotulo: "Duração" },
    { icone: "walk-outline", valor: roteiro.distancia || "—", rotulo: "Percurso" },
    { icone: "people-outline", valor: `Até ${roteiro.capacidade}`, rotulo: "Grupo" },
    { icone: "language-outline", valor: roteiro.idioma ? roteiro.idioma[0].toUpperCase() + roteiro.idioma.slice(1) : "—", rotulo: "Idioma" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View>
          <Imagem uri={roteiro.imageUrl} altura={320} />
          <View style={[styles.flutuantes, { top: insets.top + 8 }]}>
            <BotaoIcone icone="chevron-back" rotulo="Voltar" sombra onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Home"))} />
            {user?.tipo === "GUIA" || user?.tipo === "ADMIN" ? null : <BotaoFavorito ativo={favorito} onPress={alternarFavorito} />}
          </View>
        </View>

        <View style={styles.folha}>
          {aviso ? <Aviso tipo={aviso.tipo} texto={aviso.texto} /> : null}
          <View style={{ gap: 8 }}>
            {cat ? <Selo tom="laranja" icone={cat.icone} texto={cat.label} /> : null}
            <Txt v="h1">{roteiro.titulo}</Txt>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Nota nota={nota} total={total} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="location-outline" size={15} color={colors.muted} />
                <Txt v="pequeno">{roteiro.local}</Txt>
              </View>
            </View>
          </View>

          <View style={styles.fatos}>
            {fatos.map((fato) => (
              <View key={fato.rotulo} style={styles.fato}>
                <Ionicons name={fato.icone} size={20} color={colors.orange} />
                <Txt v="rotulo" numberOfLines={1}>{fato.valor}</Txt>
                <Txt v="mini">{fato.rotulo}</Txt>
              </View>
            ))}
          </View>

          <Cartao onPress={() => navigation.navigate("PerfilGuia", { id: roteiro.guia.id })} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Avatar nome={roteiro.guia.nomeCompleto} uri={roteiro.guia.fotoUrl} tamanho={48} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="mini">Seu guia</Txt>
              <Txt v="h3">{roteiro.guia.nomeCompleto}</Txt>
            </View>
            <Nota nota={roteiro.guia.notaMedia} />
            <Ionicons name="chevron-forward" size={18} color={colors.faint} />
          </Cartao>

          <Secao titulo="Sobre o passeio">
            <Txt v="corpo" cor={colors.muted}>{roteiro.descricao}</Txt>
          </Secao>

          {roteiro.incluso?.length ? (
            <Secao titulo="Incluso">
              <View style={{ gap: 10 }}>
                {roteiro.incluso.map((item) => (
                  <View key={item} style={styles.linhaLista}>
                    <View style={styles.check}><Ionicons name="checkmark" size={14} color={colors.green} /></View>
                    <Txt v="corpo">{item}</Txt>
                  </View>
                ))}
              </View>
            </Secao>
          ) : null}

          {roteiro.politicaCancelamento?.length ? (
            <Secao titulo="Cancelamento">
              <View style={{ gap: 10 }}>
                {roteiro.politicaCancelamento.map((item) => (
                  <View key={item} style={styles.linhaLista}>
                    <Ionicons name="shield-checkmark-outline" size={18} color={colors.navy} />
                    <Txt v="corpo" cor={colors.muted} style={{ flex: 1 }}>{item}</Txt>
                  </View>
                ))}
              </View>
            </Secao>
          ) : null}

          <Secao titulo="Avaliações">
            {total === 0 ? (
              <Vazio icone="star-outline" titulo="Ainda sem avaliações" texto="Seja o primeiro a contar como foi." />
            ) : (
              <>
                <Cartao style={{ flexDirection: "row", gap: 18, alignItems: "center" }}>
                  <View style={{ alignItems: "center", gap: 4 }}>
                    <Txt v="display">{formatarNota(nota)}</Txt>
                    <Estrelas nota={nota} tamanho={14} />
                    <Txt v="mini">{rotuloNota(nota)} · {total}</Txt>
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    {linhas.map((linha) => {
                      const ativo = filtroNota === linha.estrelas;
                      return (
                        <Pressable
                          key={linha.estrelas}
                          disabled={linha.quantidade === 0}
                          onPress={() => setFiltroNota(ativo ? null : linha.estrelas)}
                          style={{ flexDirection: "row", alignItems: "center", gap: 8, opacity: linha.quantidade === 0 ? 0.5 : 1 }}
                        >
                          <Txt v="mini" cor={ativo ? colors.orange : colors.muted} style={{ width: 10 }}>{linha.estrelas}</Txt>
                          <View style={styles.barra}>
                            <View style={[styles.barraCheia, { width: `${linha.percentual}%` }, ativo && { backgroundColor: colors.orange }]} />
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </Cartao>
                <Segmento<Ordem>
                  valor={ordem}
                  onChange={setOrdem}
                  opcoes={[
                    { id: "recentes", label: "Recentes" },
                    { id: "melhores", label: "Melhores" },
                    { id: "piores", label: "Críticas" },
                  ]}
                />
                {filtroNota ? (
                  <Txt v="rotulo" cor={colors.orange} onPress={() => setFiltroNota(null)}>Mostrando {filtroNota} estrelas · limpar</Txt>
                ) : null}
                {comentarios.map((item) => (
                  <Cartao key={item.id} style={{ gap: 8 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                      <Avatar nome={item.autor} tamanho={36} />
                      <View style={{ flex: 1 }}>
                        <Txt v="forte">{item.autor}</Txt>
                        <Txt v="mini">{dataBr(item.criadoEm)}</Txt>
                      </View>
                      <Estrelas nota={item.nota} tamanho={12} />
                    </View>
                    <Txt v="corpo" cor={colors.muted}>{item.texto}</Txt>
                  </Cartao>
                ))}
              </>
            )}
          </Secao>

          <Pressable
            onPress={() => {
              if (exigirLogin({ motivo: "Entre para denunciar este passeio.", voltarPara: `/home/tela-avaliacao?id=${id}` }) === "ok") setDenuncia(true);
            }}
            style={styles.denunciar}
          >
            <Ionicons name="flag-outline" size={16} color={colors.muted} />
            <Txt v="pequeno">Denunciar este passeio</Txt>
          </Pressable>
        </View>
      </ScrollView>

      <View style={[styles.rodape, { paddingBottom: 12 + insets.bottom }]}>
        <View style={{ flex: 1 }}>
          <Txt v="h2">{formatBRL(roteiro.preco)}</Txt>
          <Txt v="pequeno">por pessoa</Txt>
        </View>
        <Botao titulo="Reservar" icone="calendar-outline" onPress={reservar} style={{ paddingHorizontal: 28 }} />
      </View>

      <Folha visivel={denuncia} aoFechar={() => setDenuncia(false)} titulo="Denunciar passeio">
        <Txt v="pequeno">Conte o que aconteceu. A equipe analisa em até 48 h.</Txt>
        <Campo label="Motivo" value={motivo} onChangeText={setMotivo} multiline placeholder="Descreva o problema" />
        <Botao titulo="Enviar denúncia" carregando={enviando} disabled={!motivo.trim()} onPress={enviarDenuncia} />
      </Folha>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flutuantes: { position: "absolute", left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  folha: { marginTop: -28, backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 20, gap: 16 },
  fatos: { flexDirection: "row", backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 14, ...shadow },
  fato: { flex: 1, alignItems: "center", gap: 3, paddingHorizontal: 4 },
  linhaLista: { flexDirection: "row", alignItems: "center", gap: 10 },
  check: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.greenBg, alignItems: "center", justifyContent: "center" },
  barra: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.line, overflow: "hidden" },
  barraCheia: { height: 6, borderRadius: 3, backgroundColor: colors.star },
  denunciar: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  rodape: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
