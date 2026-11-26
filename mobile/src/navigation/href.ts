import type { UserTipo } from "../services/auth";
import type { RootStackParamList } from "./types";

type Navegador = {
  navigate: (name: keyof RootStackParamList, params?: object) => void;
};

export function telaInicial(tipo?: UserTipo): keyof RootStackParamList {
  if (tipo === "ADMIN") return "Admin";
  if (tipo === "GUIA") return "MeusRoteiros";
  return "Home";
}

export function rotaDeHref(href: string): { name: keyof RootStackParamList; params?: RootStackParamList[keyof RootStackParamList] } | null {
  if (!href) return null;
  let url: URL;
  try {
    url = new URL(href, "https://goguia.local");
  } catch {
    return null;
  }
  const path = url.pathname.replace(/\/$/, "") || "/";
  const id = url.searchParams.get("id") || undefined;
  const token = url.searchParams.get("token") || undefined;

  if (path.startsWith("/guias/")) {
    const guiaId = path.split("/")[2];
    return guiaId ? { name: "PerfilGuia", params: { id: guiaId } } : null;
  }

  if (path === "/" || path === "/home") return { name: "Home" };
  if (path === "/roteiros") {
    return {
      name: "Roteiros",
      params: {
        q: url.searchParams.get("q") || undefined,
        local: url.searchParams.get("local") || undefined,
        categoria: url.searchParams.get("categoria") || undefined,
      },
    };
  }
  if (path === "/favoritos") return { name: "Favoritos" };
  if (path === "/login") {
    return {
      name: "Login",
      params: {
        tab: url.searchParams.get("tab") === "cadastro" ? "cadastro" : "login",
        redirect: url.searchParams.get("redirect") || undefined,
        motivo: url.searchParams.get("motivo") || undefined,
      },
    };
  }
  if (path === "/esqueci-senha") return { name: "EsqueciSenha" };
  if (path === "/redefinir-senha") return { name: "RedefinirSenha", params: { token } };
  if (path === "/confirmacao-email") return { name: "ConfirmacaoEmail", params: { token } };
  if (path === "/home/tela-avaliacao/detalhes" && id) return { name: "Reserva", params: { id } };
  if (path === "/home/tela-avaliacao" && id) return { name: "DetalheRoteiro", params: { id } };
  if (path === "/home/pagamento" && id) return { name: "Pagamento", params: { id } };
  if (path === "/agendamentos") return { name: "Agendamentos" };
  if (path === "/carteira/guia") return { name: "CarteiraGuia" };
  if (path === "/carteira") return { name: "Carteira" };
  if (path === "/meus-roteiros/agenda") return { name: "AgendaGuia", params: { id } };
  if (path === "/meus-roteiros") return { name: "MeusRoteiros" };
  if (path === "/gestao-agendamentos") return { name: "GestaoAgendamentos" };
  if (path === "/historico") return { name: "Historico" };
  if (path === "/configuracoes") return { name: "Configuracoes" };
  if (path === "/chat") return { name: "Chat", params: { id } };
  if (path === "/admin") return { name: "Admin" };
  return null;
}

export function abrirHref(navigation: Navegador, href: string) {
  const rota = rotaDeHref(href);
  if (!rota) return false;
  navigation.navigate(rota.name, rota.params as object | undefined);
  return true;
}
