import { storage } from "../session";

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Json = Record<string, unknown>;

interface Usuario {
  id: string;
  nomeCompleto: string;
  email: string;
  fotoUrl: string | null;
  tipo: "TURISTA" | "GUIA" | "ADMIN";
  emailConfirmado: boolean;
}

interface Roteiro {
  id: string;
  titulo: string;
  descricao: string;
  categoria: "lazer" | "cultural" | "rural";
  local: string;
  distancia: string;
  duracao: string;
  preco: number;
  imageUrl: string | null;
  notaMedia: number;
  totalAvaliacoes: number;
  capacidade: number;
  ativo: boolean;
  destaque: boolean;
  idioma: string;
  incluso: string[];
  politicaCancelamento: string[];
  paradas: { nome: string; lat: number; lng: number }[];
  guiaId: string;
  denuncias: { id: string; motivo: string; autor: string; criadoEm: string }[];
}

const guias = {
  pedro: { id: "guia-pedro", nomeCompleto: "Pedro Marcos França", fotoUrl: null, notaMedia: 4.8 },
  lucia: { id: "guia-lucia", nomeCompleto: "Lúcia Andrade", fotoUrl: null, notaMedia: 4.6 },
};

const img = (id: string) => `https://picsum.photos/seed/${id}/800/500`;

const roteiros: Roteiro[] = [
  {
    id: "r1",
    titulo: "Bike tour pelo Eixo Monumental",
    descricao: "Pedalada guiada pelos cartões-postais de Brasília, com paradas para fotos e história da cidade.",
    categoria: "lazer",
    local: "Brasília / DF",
    distancia: "12 km",
    duracao: "3 h",
    preco: 120,
    imageUrl: img("bike"),
    notaMedia: 4.8,
    totalAvaliacoes: 18,
    capacidade: 8,
    ativo: true,
    destaque: true,
    idioma: "português",
    incluso: ["Bicicleta", "Capacete", "Água"],
    politicaCancelamento: ["Cancelamento grátis até 24 h antes.", "Depois disso, o valor não é reembolsado."],
    paradas: [
      { nome: "Torre de TV", lat: -15.7906, lng: -47.8928 },
      { nome: "Catedral", lat: -15.7984, lng: -47.8755 },
      { nome: "Congresso Nacional", lat: -15.7997, lng: -47.8642 },
    ],
    guiaId: guias.pedro.id,
    denuncias: [],
  },
  {
    id: "r2",
    titulo: "Centro histórico de Pirenópolis",
    descricao: "Caminhada pelas ruas de pedra, igrejas e cafés do centro histórico, com histórias de quem vive na cidade.",
    categoria: "cultural",
    local: "Pirenópolis / GO",
    distancia: "3 km",
    duracao: "2 h 30",
    preco: 90,
    imageUrl: img("pire"),
    notaMedia: 4.9,
    totalAvaliacoes: 11,
    capacidade: 12,
    ativo: true,
    destaque: true,
    idioma: "português",
    incluso: ["Guia local", "Água"],
    politicaCancelamento: ["Cancelamento grátis até 12 h antes."],
    paradas: [
      { nome: "Igreja Matriz", lat: -15.8522, lng: -48.959 },
      { nome: "Ponte do Carmo", lat: -15.8495, lng: -48.962 },
    ],
    guiaId: guias.lucia.id,
    denuncias: [],
  },
  {
    id: "r3",
    titulo: "Cachoeiras da Chapada",
    descricao: "Trilha leve até duas quedas d'água, com tempo para banho e lanche no mirante.",
    categoria: "rural",
    local: "Alto Paraíso / GO",
    distancia: "6 km",
    duracao: "5 h",
    preco: 180,
    imageUrl: img("chapada"),
    notaMedia: 4.7,
    totalAvaliacoes: 9,
    capacidade: 6,
    ativo: true,
    destaque: false,
    idioma: "português",
    incluso: ["Transporte do centro", "Seguro", "Lanche"],
    politicaCancelamento: ["Reagendamento grátis em caso de chuva forte."],
    paradas: [
      { nome: "Encontro no centro", lat: -14.132, lng: -47.51 },
      { nome: "Cachoeira dos Cristais", lat: -14.155, lng: -47.49 },
    ],
    guiaId: guias.pedro.id,
    denuncias: [],
  },
  {
    id: "r4",
    titulo: "Sabores do Cerrado",
    descricao: "Roteiro gastronômico com pequi, queijo e café em produtores da região.",
    categoria: "cultural",
    local: "Brasília / DF",
    distancia: "18 km",
    duracao: "4 h",
    preco: 150,
    imageUrl: img("comida"),
    notaMedia: 4.5,
    totalAvaliacoes: 7,
    capacidade: 10,
    ativo: true,
    destaque: false,
    idioma: "português",
    incluso: ["Degustação", "Água"],
    politicaCancelamento: ["Cancelamento grátis até 48 h antes."],
    paradas: [
      { nome: "Mercado", lat: -15.78, lng: -47.93 },
      { nome: "Fazenda", lat: -15.74, lng: -47.99 },
    ],
    guiaId: guias.lucia.id,
    denuncias: [{ id: "d1", motivo: "Horário informado diferente do combinado.", autor: "Marina Lima", criadoEm: "2026-11-20T14:00:00.000Z" }],
  },
];

const avaliacoes: Record<string, { autor: string; texto: string; nota: number; criadoEm: string }[]> = {
  r1: [
    { autor: "Marina Lima", texto: "Passeio leve e o Pedro explica cada prédio sem pressa.", nota: 5, criadoEm: "2026-11-02T12:00:00.000Z" },
    { autor: "João Pedro", texto: "Bicicletas boas. Queria só um pouco mais de sombra.", nota: 4, criadoEm: "2026-10-18T12:00:00.000Z" },
  ],
  r2: [{ autor: "Clara Nunes", texto: "A cidade fica ainda melhor com quem nasceu lá.", nota: 5, criadoEm: "2026-11-10T12:00:00.000Z" }],
  r3: [{ autor: "Rafael Dias", texto: "Trilha tranquila e o banho na cachoeira valeu o dia.", nota: 5, criadoEm: "2026-09-01T12:00:00.000Z" }],
  r4: [{ autor: "Helena Cruz", texto: "Comida ótima. O deslocamento entre os pontos foi longo.", nota: 4, criadoEm: "2026-08-12T12:00:00.000Z" }],
};

const agendas: Record<string, { diasSemana: number[]; horarios: string[]; datasBloqueadas: string[] }> = {};
for (const roteiro of roteiros) {
  agendas[roteiro.id] = { diasSemana: [1, 2, 3, 4, 5, 6], horarios: ["09:00", "14:00"], datasBloqueadas: [] };
}

const favoritos = new Set<string>(["r2"]);

interface Reserva {
  id: string;
  status: "AGUARDANDO_PAGAMENTO" | "PENDENTE" | "CONFIRMADA" | "RECUSADA" | "CONCLUIDA" | "CANCELADA";
  data: string;
  horario: string;
  quantidade: number;
  precoUnitario: number;
  extras: number;
  total: number;
  roteiroId: string;
  cupom?: { codigo: string; tipo: "PERCENTUAL" | "VALOR"; valor: number; desconto: number };
  cashbackAplicado?: number;
}

const reservas: Reserva[] = [
  {
    id: "res-1",
    status: "CONFIRMADA",
    data: "2026-12-05",
    horario: "09:00",
    quantidade: 2,
    precoUnitario: 120,
    extras: 0,
    total: 240,
    roteiroId: "r1",
  },
  {
    id: "res-2",
    status: "CONCLUIDA",
    data: "2026-10-12",
    horario: "14:00",
    quantidade: 1,
    precoUnitario: 90,
    extras: 0,
    total: 90,
    roteiroId: "r2",
  },
];

const pagamentos: Record<string, { leituras: number; pago: boolean }> = {};
const mensagens: Record<string, { id: string; texto: string; criadoEm: string; remetenteId: string; minha: boolean }[]> = {
  "conv-1": [
    { id: "m1", texto: "Oi! O ponto de encontro é na Torre de TV, em frente à bilheteria.", criadoEm: "2026-11-25T13:00:00.000Z", remetenteId: "guia-pedro", minha: false },
    { id: "m2", texto: "Perfeito, chego 10 minutos antes.", criadoEm: "2026-11-25T13:05:00.000Z", remetenteId: "turista-ana", minha: true },
  ],
};

let cashback = 36;
const saques: { id: string; valor: number; metodo: "PIX" | "CONTA_BANCARIA"; status: "PENDENTE" | "PROCESSANDO" | "CONCLUIDO"; criadoEm: string; guia: { id: string; nomeCompleto: string } }[] = [
  { id: "saque-1", valor: 320, metodo: "PIX", status: "PENDENTE", criadoEm: "2026-11-22T10:00:00.000Z", guia: { id: guias.pedro.id, nomeCompleto: guias.pedro.nomeCompleto } },
];

const cupons: { id: string; codigo: string; tipo: "PERCENTUAL" | "VALOR"; valor: number; ativo: boolean; expiraEm: string | null }[] = [
  { id: "cupom-1", codigo: "BEMVINDO10", tipo: "PERCENTUAL", valor: 10, ativo: true, expiraEm: null },
];

const guiasAdmin = [
  { id: "guia-novo", nomeCompleto: "Camila Rocha", email: "camila@goguia.test", fotoUrl: null, cidade: "Goiânia", criadoEm: "2026-11-24T10:00:00.000Z", statusAprovacao: "PENDENTE" as "PENDENTE" | "APROVADO" | "RECUSADO" },
  { id: guias.pedro.id, nomeCompleto: guias.pedro.nomeCompleto, email: "guia@goguia.test", fotoUrl: null, cidade: "Brasília", criadoEm: "2026-01-10T10:00:00.000Z", statusAprovacao: "APROVADO" as const },
];

let perfil = {
  telefone: "(61) 99999-0000",
  endereco: "SQN 102",
  cidade: "Brasília",
  estado: "DF",
  cep: "70722-000",
};

let perfilGuia = {
  bio: "Guia de Brasília. Levo grupos de bike e trilhas leves pelo cerrado.",
  idiomas: ["português", "inglês"],
  cidade: "Brasília",
  estado: "DF",
};

const notificacoes = [
  { id: "n1", tipo: "RESERVA_CONFIRMADA", titulo: "Reserva confirmada", texto: "Pedro confirmou o Bike tour pelo Eixo Monumental.", lida: false, criadoEm: "2026-11-25T15:00:00.000Z", href: "/agendamentos" },
  { id: "n2", tipo: "MENSAGEM", titulo: "Nova mensagem", texto: "Pedro enviou o ponto de encontro.", lida: false, criadoEm: "2026-11-25T13:00:00.000Z", href: "/chat?id=conv-1" },
];

function usuarioDe(email: string, tipo?: Usuario["tipo"], nome?: string): Usuario {
  const limpo = email.trim().toLowerCase();
  const local = limpo.split("@")[0] ?? "";
  const papel: Usuario["tipo"] = tipo ?? (local.includes("admin") ? "ADMIN" : local.includes("guia") ? "GUIA" : "TURISTA");
  const nomes = { TURISTA: "Ana Souza", GUIA: "Pedro Marcos França", ADMIN: "Isabela Admin" };
  return {
    id: papel === "GUIA" ? guias.pedro.id : papel === "ADMIN" ? "admin-1" : "turista-ana",
    nomeCompleto: nome?.trim() || nomes[papel],
    email: limpo || "turista@goguia.test",
    fotoUrl: null,
    tipo: papel,
    emailConfirmado: true,
  };
}

function usuarioAtual(): Usuario {
  const raw = storage.getItem("user");
  if (raw) {
    try {
      return JSON.parse(raw) as Usuario;
    } catch {
      /* segue o mock padrão */
    }
  }
  return usuarioDe("turista@goguia.test", "TURISTA");
}

function guiaDe(id: string) {
  return id === guias.lucia.id ? guias.lucia : guias.pedro;
}

function listaItem(roteiro: Roteiro) {
  const guia = guiaDe(roteiro.guiaId);
  return {
    id: roteiro.id,
    titulo: roteiro.titulo,
    descricao: roteiro.descricao,
    categoria: roteiro.categoria,
    local: roteiro.local,
    distancia: roteiro.distancia,
    duracao: roteiro.duracao,
    preco: roteiro.preco,
    imageUrl: roteiro.imageUrl,
    notaMedia: roteiro.notaMedia,
    totalAvaliacoes: roteiro.totalAvaliacoes,
    guia: { id: guia.id, nomeCompleto: guia.nomeCompleto, fotoUrl: guia.fotoUrl, notaMedia: guia.notaMedia },
  };
}

function detalhe(roteiro: Roteiro) {
  return {
    ...listaItem(roteiro),
    capacidade: roteiro.capacidade,
    ativo: roteiro.ativo,
    destaque: roteiro.destaque,
    idioma: roteiro.idioma,
    incluso: roteiro.incluso,
    politicaCancelamento: roteiro.politicaCancelamento,
    paradas: roteiro.paradas,
  };
}

function normalizar(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function acharRoteiro(id: string) {
  return roteiros.find((item) => item.id === id);
}

function reservaCompleta(reserva: Reserva) {
  const roteiro = acharRoteiro(reserva.roteiroId) ?? roteiros[0];
  const guia = guiaDe(roteiro.guiaId);
  return {
    id: reserva.id,
    status: reserva.status,
    data: reserva.data,
    horario: reserva.horario,
    quantidade: reserva.quantidade,
    precoUnitario: reserva.precoUnitario,
    extras: reserva.extras,
    total: reserva.total,
    roteiro: {
      id: roteiro.id,
      titulo: roteiro.titulo,
      descricao: roteiro.descricao,
      imageUrl: roteiro.imageUrl,
      local: roteiro.local,
      incluso: roteiro.incluso,
      politicaCancelamento: roteiro.politicaCancelamento,
    },
    guia: { id: guia.id, nomeCompleto: guia.nomeCompleto },
  };
}

function reservaTurista(reserva: Reserva) {
  const roteiro = acharRoteiro(reserva.roteiroId) ?? roteiros[0];
  return {
    id: reserva.id,
    roteiro: roteiro.titulo,
    guiaId: roteiro.guiaId,
    data: reserva.data,
    horario: reserva.horario,
    quantidade: reserva.quantidade,
    status: reserva.status,
    total: reserva.total,
  };
}

function reservaGuia(reserva: Reserva) {
  const roteiro = acharRoteiro(reserva.roteiroId) ?? roteiros[0];
  const base = {
    id: reserva.id,
    quando: `${reserva.data}T${reserva.horario}:00`,
    data: reserva.data,
    horario: reserva.horario,
    roteiro: roteiro.titulo,
    roteiroId: roteiro.id,
    cliente: { id: "turista-ana", nomeCompleto: "Ana Souza", fotoUrl: null },
    quantidade: reserva.quantidade,
    extras: reserva.extras,
    total: reserva.total,
    status: reserva.status,
  };
  return {
    ...base,
    local: roteiro.local,
    endereco: "Ponto combinado no chat",
    duracao: roteiro.duracao,
    capacidade: roteiro.capacidade,
    idioma: roteiro.idioma,
    descricao: roteiro.descricao,
    incluso: roteiro.incluso,
    politicaCancelamento: roteiro.politicaCancelamento,
  };
}

function perfilPublico(id: string) {
  const guia = guiaDe(id);
  const dele = roteiros.filter((item) => item.guiaId === guia.id && item.ativo);
  return {
    id: guia.id,
    nomeCompleto: guia.nomeCompleto,
    fotoUrl: guia.fotoUrl,
    bio: guia.id === guias.pedro.id ? perfilGuia.bio : "Guia de cidades históricas em Goiás.",
    idiomas: guia.id === guias.pedro.id ? perfilGuia.idiomas : ["português"],
    cidade: guia.id === guias.pedro.id ? perfilGuia.cidade : "Pirenópolis",
    estado: "GO",
    notaMedia: guia.notaMedia,
    totalAvaliacoes: dele.reduce((soma, item) => soma + item.totalAvaliacoes, 0),
    aprovado: true,
    email: guia.id === guias.pedro.id ? "guia@goguia.test" : "lucia@goguia.test",
    roteiros: dele.map(listaItem),
  };
}

function camposForm(form: FormData) {
  const saida: Record<string, string> = {};
  const partes = (form as unknown as { _parts?: [string, unknown][] })._parts ?? [];
  for (const [chave, valor] of partes) {
    if (typeof valor === "string") saida[chave] = valor;
  }
  if (Object.keys(saida).length === 0 && typeof form.get === "function") {
    for (const chave of ["nomeCompleto", "email", "senha", "tipo"]) {
      const valor = form.get(chave);
      if (typeof valor === "string") saida[chave] = valor;
    }
  }
  return saida;
}

function distribuicao(id: string) {
  const notas = [5, 4, 3, 2, 1].map((nota) => ({
    label: String(nota),
    quantidade: (avaliacoes[id] ?? []).filter((item) => item.nota === nota).length,
  }));
  return notas;
}

export function responderMock(metodo: Metodo, endpoint: string, corpo?: unknown): unknown {
  const [caminho, busca = ""] = endpoint.split("?");
  const params = new URLSearchParams(busca);
  const body = (corpo && typeof corpo === "object" ? corpo : {}) as Json;
  const partes = caminho.split("/").filter(Boolean);

  if (metodo === "POST" && caminho === "/auth/login") {
    const user = usuarioDe(String(body.email ?? ""));
    return { token: "mock-token", expiresIn: 60 * 60 * 8, user };
  }
  if (metodo === "POST" && caminho === "/auth/cadastro") {
    const user = usuarioDe(String(body.email ?? ""), body.tipo as Usuario["tipo"], String(body.nomeCompleto ?? ""));
    return { token: "mock-token", expiresIn: 60 * 60 * 8, user };
  }
  if (metodo === "GET" && caminho === "/auth/me") return usuarioAtual();
  if (metodo === "POST" && caminho === "/auth/logout") return undefined;
  if (metodo === "POST" && caminho === "/auth/esqueci-senha") return { message: "Se o e-mail existir, enviaremos instruções." };
  if (metodo === "POST" && caminho === "/auth/redefinir-senha") return { message: "Senha alterada." };
  if (metodo === "POST" && caminho === "/auth/confirmar-email") return { message: "E-mail confirmado com sucesso." };

  if (metodo === "GET" && caminho === "/roteiros/localizacoes") {
    const mapa = new Map<string, number>();
    for (const item of roteiros.filter((roteiro) => roteiro.ativo)) mapa.set(item.local, (mapa.get(item.local) ?? 0) + 1);
    const detalhes = [...mapa.entries()].map(([nome, totalRoteiros]) => ({ nome, totalRoteiros }));
    return { items: detalhes.map((item) => item.nome), detalhes };
  }

  if (metodo === "GET" && partes[0] === "roteiros" && partes.length === 1) {
    const q = normalizar(params.get("q") ?? "");
    const local = normalizar(params.get("local") ?? "");
    const categoria = params.get("categoria");
    let items = roteiros.filter((item) => item.ativo);
    if (params.get("destaque") === "true") items = items.filter((item) => item.destaque);
    if (categoria) items = items.filter((item) => item.categoria === categoria);
    if (local) items = items.filter((item) => normalizar(item.local).includes(local));
    if (q) {
      items = items.filter(
        (item) =>
          normalizar(item.titulo).includes(q) ||
          normalizar(item.descricao).includes(q) ||
          normalizar(item.local).includes(q) ||
          normalizar(guiaDe(item.guiaId).nomeCompleto).includes(q)
      );
    }
    return { items: items.map(listaItem) };
  }

  if (metodo === "GET" && partes[0] === "roteiros" && partes[2] === "avaliacoes") {
    const roteiro = acharRoteiro(partes[1]);
    const comentarios = (avaliacoes[partes[1]] ?? []).map((item, indice) => ({ id: `${partes[1]}-${indice}`, ...item }));
    return {
      notaMedia: roteiro?.notaMedia ?? 0,
      total: roteiro?.totalAvaliacoes ?? comentarios.length,
      distribuicao: distribuicao(partes[1]),
      comentarios,
    };
  }

  if (metodo === "GET" && partes[0] === "roteiros" && partes[2] === "disponibilidade") {
    const agenda = agendas[partes[1]] ?? { diasSemana: [1, 2, 3, 4, 5], horarios: ["09:00"], datasBloqueadas: [] };
    const data = params.get("data") || "";
    const dia = new Date(`${data}T00:00:00`).getDay();
    const livre = agenda.diasSemana.includes(dia) && !agenda.datasBloqueadas.includes(data);
    const roteiro = acharRoteiro(partes[1]);
    return {
      data,
      horarios: livre ? agenda.horarios.map((horario) => ({ horario, vagas: roteiro?.capacidade ?? 6 })) : [],
    };
  }

  if (metodo === "POST" && partes[0] === "roteiros" && partes[2] === "denuncias") {
    const roteiro = acharRoteiro(partes[1]);
    const denuncia = { id: `d-${Date.now()}`, motivo: String(body.motivo ?? ""), autor: usuarioAtual().nomeCompleto, criadoEm: new Date().toISOString() };
    roteiro?.denuncias.push(denuncia);
    return { id: denuncia.id };
  }

  if (metodo === "GET" && partes[0] === "roteiros" && partes.length === 2) {
    const roteiro = acharRoteiro(partes[1]);
    if (!roteiro) throw { response: { status: 404, data: { message: "Roteiro não encontrado" } }, message: "Roteiro não encontrado" };
    return detalhe(roteiro);
  }

  if (caminho === "/turista/favoritos" && metodo === "GET") {
    return { items: roteiros.filter((item) => favoritos.has(item.id)).map((item) => ({ roteiroId: item.id, titulo: item.titulo, descricao: item.descricao, imageUrl: item.imageUrl })) };
  }
  if (caminho === "/turista/favoritos" && metodo === "POST") {
    const roteiro = acharRoteiro(String(body.roteiroId));
    if (roteiro) favoritos.add(roteiro.id);
    return { roteiroId: roteiro?.id, titulo: roteiro?.titulo, descricao: roteiro?.descricao, imageUrl: roteiro?.imageUrl };
  }
  if (metodo === "DELETE" && partes[0] === "turista" && partes[1] === "favoritos") {
    favoritos.delete(partes[2]);
    return undefined;
  }

  if (caminho === "/usuario/perfil" && metodo === "GET") {
    const user = usuarioAtual();
    return { id: user.id, nomeCompleto: user.nomeCompleto, email: user.email, fotoUrl: user.fotoUrl, tipo: user.tipo, ...perfil };
  }
  if (caminho === "/usuario/perfil" && metodo === "PUT") {
    perfil = { ...perfil, ...body } as typeof perfil;
    const user = { ...usuarioAtual(), nomeCompleto: String(body.nomeCompleto ?? usuarioAtual().nomeCompleto), email: String(body.email ?? usuarioAtual().email) };
    storage.setItem("user", JSON.stringify(user));
    return { ...user, ...perfil };
  }
  if (caminho === "/usuario/senha" && metodo === "PUT") return undefined;
  if (caminho === "/usuario/conta" && metodo === "DELETE") return undefined;

  if (caminho === "/reservas" && metodo === "POST") {
    const roteiro = acharRoteiro(String(body.roteiroId)) ?? roteiros[0];
    const quantidade = Number(body.quantidade) || 1;
    const reserva: Reserva = {
      id: `res-${Date.now()}`,
      status: "AGUARDANDO_PAGAMENTO",
      data: String(body.data),
      horario: String(body.horario),
      quantidade,
      precoUnitario: roteiro.preco,
      extras: 0,
      total: roteiro.preco * quantidade,
      roteiroId: roteiro.id,
    };
    reservas.unshift(reserva);
    return reservaCompleta(reserva);
  }
  if (metodo === "GET" && partes[0] === "reservas" && partes.length === 2) {
    const reserva = reservas.find((item) => item.id === partes[1]);
    if (!reserva) throw { response: { status: 404, data: {} }, message: "Reserva não encontrada" };
    return reservaCompleta(reserva);
  }
  if (caminho.startsWith("/turista/reservas") && metodo === "GET") {
    const status = params.get("status");
    return { items: reservas.filter((item) => !status || item.status === status).map(reservaTurista) };
  }

  if (metodo === "POST" && partes[0] === "reservas" && partes[2] === "cupom") {
    const reserva = reservas.find((item) => item.id === partes[1]);
    const codigo = String(body.codigo ?? "").toUpperCase();
    const cupom = cupons.find((item) => item.codigo === codigo && item.ativo);
    if (!reserva || !cupom) throw { response: { status: 400, data: { message: "Cupom inválido.", code: "CUPOM_INVALIDO" } }, message: "Cupom inválido." };
    const bruto = reserva.precoUnitario * reserva.quantidade + reserva.extras;
    const desconto = cupom.tipo === "PERCENTUAL" ? Math.round(bruto * cupom.valor) / 100 : Math.min(cupom.valor, bruto);
    reserva.cupom = { codigo: cupom.codigo, tipo: cupom.tipo, valor: cupom.valor, desconto };
    reserva.total = Math.max(0, bruto - desconto - (reserva.cashbackAplicado ?? 0));
    return { codigo: cupom.codigo, tipo: cupom.tipo, valor: cupom.valor, desconto, total: reserva.total };
  }

  if (partes[0] === "reservas" && partes[2] === "pagamento") {
    const reserva = reservas.find((item) => item.id === partes[1]);
    if (!reserva) throw { response: { status: 404, data: {} }, message: "Reserva não encontrada" };
    if (metodo === "POST" && body.metodo === "CARTAO") {
      throw { response: { status: 501, data: { message: "Cartão indisponível no momento." } }, message: "Cartão indisponível no momento." };
    }
    if (metodo === "POST" && body.usarCashback && !reserva.cashbackAplicado && cashback > 0) {
      const usado = Math.min(cashback, reserva.total);
      reserva.cashbackAplicado = usado;
      reserva.total = Math.max(0, reserva.total - usado);
      cashback -= usado;
    }
    if (!pagamentos[reserva.id]) pagamentos[reserva.id] = { leituras: 0, pago: false };
    if (metodo === "GET") {
      pagamentos[reserva.id].leituras += 1;
      if (pagamentos[reserva.id].leituras >= 2) {
        pagamentos[reserva.id].pago = true;
        if (reserva.status === "AGUARDANDO_PAGAMENTO") reserva.status = "PENDENTE";
      }
    }
    const pago = pagamentos[reserva.id].pago;
    return {
      metodo: "PIX",
      status: pago ? "PAGO" : "PENDENTE",
      copiaECola: "00020126580014BR.GOV.BCB.PIX0136goguia-mock5204000053039865406120.005802BR5920GoGuia6009Brasilia62070503***6304MOCK",
      expiraEm: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      desconto: reserva.cupom?.desconto ?? 0,
      cashbackAplicado: reserva.cashbackAplicado ?? 0,
      total: reserva.total,
    };
  }

  if (partes[0] === "guia" && partes[1] === "roteiros" && partes[3] === "agenda") {
    const id = partes[2];
    if (!agendas[id]) agendas[id] = { diasSemana: [1, 2, 3, 4, 5], horarios: ["09:00"], datasBloqueadas: [] };
    if (metodo === "PUT") {
      agendas[id] = {
        diasSemana: Array.isArray(body.diasSemana) ? (body.diasSemana as number[]) : agendas[id].diasSemana,
        horarios: Array.isArray(body.horarios) ? (body.horarios as string[]) : agendas[id].horarios,
        datasBloqueadas: Array.isArray(body.datasBloqueadas) ? (body.datasBloqueadas as string[]) : agendas[id].datasBloqueadas,
      };
    }
    return agendas[id];
  }
  if (metodo === "PATCH" && partes[0] === "guia" && partes[1] === "roteiros" && partes[3] === "ativo") {
    const roteiro = acharRoteiro(partes[2]);
    if (roteiro) roteiro.ativo = Boolean(body.ativo);
    return { id: partes[2], ativo: Boolean(body.ativo) };
  }
  if (metodo === "PUT" && partes[0] === "guia" && partes[1] === "roteiros" && partes.length === 3) {
    const roteiro = acharRoteiro(partes[2]);
    if (roteiro && typeof body.preco === "number") roteiro.preco = body.preco;
    return roteiro ? detalhe(roteiro) : {};
  }
  if (caminho === "/guia/roteiros" && metodo === "POST") {
    const novo: Roteiro = {
      id: `r-${Date.now()}`,
      titulo: String(body.titulo ?? "Novo roteiro"),
      descricao: String(body.descricao ?? ""),
      categoria: (body.categoria as Roteiro["categoria"]) || "cultural",
      local: String(body.local ?? "Brasília / DF"),
      distancia: "0 km",
      duracao: String(body.duracao ?? "2 h"),
      preco: Number(body.preco) || 0,
      imageUrl: null,
      notaMedia: 0,
      totalAvaliacoes: 0,
      capacidade: Number(body.capacidade) || 1,
      ativo: true,
      destaque: false,
      idioma: "português",
      incluso: Array.isArray(body.incluso) ? (body.incluso as string[]) : [],
      politicaCancelamento: ["Cancelamento grátis até 24 h antes."],
      paradas: [],
      guiaId: guias.pedro.id,
      denuncias: [],
    };
    roteiros.unshift(novo);
    agendas[novo.id] = { diasSemana: [1, 2, 3, 4, 5], horarios: ["09:00"], datasBloqueadas: [] };
    return detalhe(novo);
  }
  if (caminho.startsWith("/guia/roteiros") && metodo === "GET" && partes.length === 2) {
    const q = normalizar(params.get("q") ?? "");
    const items = roteiros
      .filter((item) => item.guiaId === guias.pedro.id)
      .filter((item) => !q || normalizar(item.titulo).includes(q))
      .map((item) => ({ id: item.id, titulo: item.titulo, descricao: item.descricao, duracao: item.duracao, capacidade: item.capacidade, preco: item.preco, imageUrl: item.imageUrl, ativo: item.ativo, categoria: item.categoria, local: item.local }));
    return { items };
  }

  if (caminho.startsWith("/guia/reservas") && metodo === "GET" && partes.length === 2) {
    const quando = params.get("quando") === "historico" ? "historico" : "proximas";
    const historico = new Set(["CONCLUIDA", "RECUSADA", "CANCELADA"]);
    const items = reservas.filter((item) => (quando === "historico" ? historico.has(item.status) : !historico.has(item.status)));
    return { items: items.map(reservaGuia) };
  }
  if (metodo === "GET" && partes[0] === "guia" && partes[1] === "reservas" && partes.length === 3) {
    const reserva = reservas.find((item) => item.id === partes[2]);
    return reserva ? reservaGuia(reserva) : {};
  }
  if (metodo === "POST" && partes[0] === "guia" && partes[1] === "reservas" && (partes[3] === "aceitar" || partes[3] === "recusar")) {
    const reserva = reservas.find((item) => item.id === partes[2]);
    if (reserva) reserva.status = partes[3] === "aceitar" ? "CONFIRMADA" : "RECUSADA";
    return { id: partes[2], status: reserva?.status };
  }
  if (caminho === "/guia/resumo-semana") {
    const abertas = reservas.filter((item) => item.status === "PENDENTE" || item.status === "CONFIRMADA");
    return { totalReservas: abertas.length, faturamentoPrevisto: abertas.reduce((soma, item) => soma + item.total, 0) };
  }

  if (caminho === "/conversas" && metodo === "POST") {
    return {
      id: "conv-1",
      reservaId: String(body.reservaId),
      roteiro: { id: "r1", titulo: roteiros[0].titulo, imageUrl: roteiros[0].imageUrl },
      outroUsuario: { id: guias.pedro.id, nomeCompleto: guias.pedro.nomeCompleto, fotoUrl: null, online: true },
      ultimaMensagem: mensagens["conv-1"].at(-1) ? { texto: mensagens["conv-1"].at(-1)!.texto, criadoEm: mensagens["conv-1"].at(-1)!.criadoEm, minha: mensagens["conv-1"].at(-1)!.minha } : null,
      atualizadoEm: new Date().toISOString(),
    };
  }
  if (caminho === "/conversas" && metodo === "GET") {
    const ultima = mensagens["conv-1"].at(-1);
    return {
      items: [
        {
          id: "conv-1",
          reservaId: "res-1",
          roteiro: { id: "r1", titulo: roteiros[0].titulo, imageUrl: roteiros[0].imageUrl },
          outroUsuario: { id: guias.pedro.id, nomeCompleto: guias.pedro.nomeCompleto, fotoUrl: null, online: true },
          ultimaMensagem: ultima ? { texto: ultima.texto, criadoEm: ultima.criadoEm, minha: ultima.minha } : null,
          atualizadoEm: ultima?.criadoEm ?? new Date().toISOString(),
        },
      ],
    };
  }
  if (partes[0] === "conversas" && partes[2] === "mensagens" && metodo === "GET") {
    return { items: mensagens[partes[1]] ?? [] };
  }
  if (partes[0] === "conversas" && partes[2] === "mensagens" && metodo === "POST") {
    const mensagem = { id: `m-${Date.now()}`, texto: String(body.texto ?? ""), criadoEm: new Date().toISOString(), remetenteId: usuarioAtual().id, minha: true };
    if (!mensagens[partes[1]]) mensagens[partes[1]] = [];
    mensagens[partes[1]].push(mensagem);
    return mensagem;
  }

  if (caminho === "/turista/carteira") {
    const pagos = reservas.filter((item) => item.status !== "AGUARDANDO_PAGAMENTO" && item.status !== "CANCELADA" && item.status !== "RECUSADA");
    return { pagamentosRealizados: pagos.reduce((soma, item) => soma + item.total, 0), creditosPromocionais: 0, cashback, vouchers: 1 };
  }
  if (caminho === "/guia/carteira") {
    return { saldoDisponivel: 860, saldoPendente: 240, ganhosMes: 1100, acumulado: 4280, taxasPlataforma: 120, liquido: 980, proximoPagamento: "2026-12-05" };
  }
  if (caminho === "/guia/saques" && metodo === "GET") return { items: saques };
  if (caminho === "/guia/saques" && metodo === "POST") {
    const saque = { id: `saque-${Date.now()}`, valor: Number(body.valor) || 0, metodo: (body.metodo as "PIX") || "PIX", status: "PENDENTE" as const, criadoEm: new Date().toISOString(), guia: { id: guias.pedro.id, nomeCompleto: guias.pedro.nomeCompleto } };
    saques.unshift(saque);
    return saque;
  }

  if (metodo === "GET" && partes[0] === "guias" && partes.length === 2) {
    if (!guiasAdmin.some((item) => item.id === partes[1] && item.statusAprovacao === "APROVADO") && partes[1] !== guias.pedro.id && partes[1] !== guias.lucia.id) {
      throw { response: { status: 404, data: {} }, message: "Perfil indisponível" };
    }
    return perfilPublico(partes[1]);
  }
  if (caminho === "/guia/perfil" && metodo === "GET") return { ...perfilPublico(guias.pedro.id), email: "guia@goguia.test", aprovado: true, roteiros: roteiros.filter((item) => item.guiaId === guias.pedro.id).map(listaItem) };
  if (caminho === "/guia/perfil" && metodo === "PUT") {
    perfilGuia = { bio: String(body.bio ?? ""), idiomas: (body.idiomas as string[]) ?? [], cidade: String(body.cidade ?? ""), estado: String(body.estado ?? "") };
    return { ...perfilPublico(guias.pedro.id), ...perfilGuia, email: "guia@goguia.test" };
  }

  if (caminho === "/notificacoes" && metodo === "GET") return { items: notificacoes };
  if (metodo === "PATCH" && partes[0] === "notificacoes" && partes[2] === "lida") {
    const aviso = notificacoes.find((item) => item.id === partes[1]);
    if (aviso) aviso.lida = true;
    return undefined;
  }

  if (caminho.startsWith("/admin/guias") && metodo === "GET") {
    const status = params.get("status");
    return { items: guiasAdmin.filter((item) => !status || item.statusAprovacao === status) };
  }
  if (metodo === "POST" && partes[0] === "admin" && partes[1] === "guias" && (partes[3] === "aprovar" || partes[3] === "recusar")) {
    const guia = guiasAdmin.find((item) => item.id === partes[2]);
    if (guia) guia.statusAprovacao = partes[3] === "aprovar" ? "APROVADO" : "RECUSADO";
    return { id: partes[2], statusAprovacao: guia?.statusAprovacao };
  }
  if (caminho === "/admin/roteiros" && metodo === "GET") {
    return { items: roteiros.map((item) => ({ id: item.id, titulo: item.titulo, ativo: item.ativo, destaque: item.destaque, denuncias: item.denuncias.length, guia: { id: item.guiaId, nomeCompleto: guiaDe(item.guiaId).nomeCompleto } })) };
  }
  if (metodo === "PATCH" && partes[0] === "admin" && partes[1] === "roteiros" && partes[3] === "destaque") {
    const roteiro = acharRoteiro(partes[2]);
    if (roteiro) roteiro.destaque = Boolean(body.destaque);
    return { id: partes[2], destaque: Boolean(body.destaque) };
  }
  if (metodo === "PATCH" && partes[0] === "admin" && partes[1] === "roteiros" && partes[3] === "ativo") {
    const roteiro = acharRoteiro(partes[2]);
    if (roteiro) roteiro.ativo = Boolean(body.ativo);
    return { id: partes[2], ativo: Boolean(body.ativo) };
  }
  if (caminho === "/admin/denuncias") {
    return { items: roteiros.flatMap((roteiro) => roteiro.denuncias.map((item) => ({ ...item, roteiroId: roteiro.id, roteiro: roteiro.titulo }))) };
  }
  if (caminho === "/admin/saques" && metodo === "GET") return { items: saques };
  if (metodo === "PATCH" && partes[0] === "admin" && partes[1] === "saques") {
    const saque = saques.find((item) => item.id === partes[2]);
    if (saque && (body.status === "PROCESSANDO" || body.status === "CONCLUIDO")) saque.status = body.status;
    return saque;
  }
  if (caminho === "/admin/cupons" && metodo === "GET") return { items: cupons };
  if (caminho === "/admin/cupons" && metodo === "POST") {
    const cupom = { id: `cupom-${Date.now()}`, codigo: String(body.codigo ?? "").toUpperCase(), tipo: (body.tipo as "PERCENTUAL" | "VALOR") || "PERCENTUAL", valor: Number(body.valor) || 0, ativo: true, expiraEm: (body.expiraEm as string) || null };
    cupons.unshift(cupom);
    return cupom;
  }

  if (metodo === "GET") return { items: [] };
  return {};
}

export function responderFormulario(endpoint: string, form: FormData) {
  if (endpoint === "/auth/cadastro") {
    const campos = camposForm(form);
    return responderMock("POST", endpoint, campos);
  }
  if (endpoint === "/guia/perfil/foto") return responderMock("GET", "/guia/perfil");
  return {};
}
