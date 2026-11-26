import type { StatusReserva } from "../services/dominio";
import type { Icone, Tom } from "./ui";

export const STATUS_RESERVA: Record<StatusReserva, { tom: Tom; icone: Icone; label: string }> = {
  AGUARDANDO_PAGAMENTO: { tom: "ambar", icone: "time-outline", label: "A pagar" },
  PENDENTE: { tom: "azul", icone: "hourglass-outline", label: "Aguardando guia" },
  CONFIRMADA: { tom: "verde", icone: "checkmark-circle", label: "Confirmada" },
  CONCLUIDA: { tom: "navy", icone: "flag-outline", label: "Concluída" },
  RECUSADA: { tom: "vermelho", icone: "close-circle-outline", label: "Recusada" },
  CANCELADA: { tom: "cinza", icone: "remove-circle-outline", label: "Cancelada" },
};

export const ATIVAS: StatusReserva[] = ["AGUARDANDO_PAGAMENTO", "PENDENTE", "CONFIRMADA"];
