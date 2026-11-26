export function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

export function dataBr(iso: string) {
  if (!iso) return "";
  const data = iso.includes("T") ? new Date(iso) : new Date(`${iso}T00:00:00`);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function dataBrLonga(iso: string) {
  const data = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function hora(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function dataHoraCurta(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isoDe(data: Date) {
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function proximosDias(quantidade: number, inicio = new Date()) {
  return Array.from({ length: quantidade }, (_, i) => {
    const data = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    return isoDe(data);
  });
}

export function partesData(iso: string) {
  const data = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(data.getTime())) return { dia: "--", mes: "", semana: "" };
  return {
    dia: String(data.getDate()).padStart(2, "0"),
    mes: data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
    semana: data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
  };
}

export function dataIsoBr(iso: string) {
  const [ano, mes, dia] = iso.split("-");
  if (!ano || !mes || !dia) return iso;
  return `${dia}/${mes}/${ano}`;
}
