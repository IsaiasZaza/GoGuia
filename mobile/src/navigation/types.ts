export type RootStackParamList = {
  Home: undefined;
  Login: { tab?: "login" | "cadastro"; redirect?: string; motivo?: string; tipo?: "TURISTA" | "GUIA" } | undefined;
  EsqueciSenha: undefined;
  RedefinirSenha: { token?: string } | undefined;
  ConfirmacaoEmail: { token?: string } | undefined;
  Roteiros: { q?: string; local?: string; categoria?: string } | undefined;
  DetalheRoteiro: { id: string };
  Reserva: { id: string };
  Pagamento: { id: string };
  Agendamentos: undefined;
  Favoritos: undefined;
  Carteira: undefined;
  Chat: { id?: string } | undefined;
  Configuracoes: undefined;
  PerfilGuia: { id: string };
  MeusRoteiros: undefined;
  AgendaGuia: { id?: string } | undefined;
  GestaoAgendamentos: undefined;
  Historico: undefined;
  CarteiraGuia: undefined;
  Admin: undefined;
  Conta: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
