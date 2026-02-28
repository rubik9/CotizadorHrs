import type { SalaryType } from "./employee";

export type DayKey = "lun" | "mar" | "mie" | "jue" | "vie" | "sab" | "dom";

export function salarioHora(
  salarioCotizado: number,
  tipo: SalaryType,
  horasJornada = 8
) {
  const salarioDiario =
    tipo === "DIARIO"
      ? salarioCotizado
      : salarioCotizado / 30.4; // aproximación configurable

  return salarioDiario / horasJornada;
}

/** Split automático por semana: hasta 9 dobles, excedente triple */
export function splitHorasExtraSemana(horasExtraTotales: number) {
  const safe = Math.max(
    0,
    Number.isFinite(horasExtraTotales) ? horasExtraTotales : 0
  );
  const dobles = Math.min(safe, 9);
  const triples = Math.max(safe - 9, 0);
  return { dobles, triples };
}

/** Suma total semanal desde captura por día */
export function sumSemana(extra: Record<DayKey, number>) {
  return (Object.values(extra) as number[]).reduce(
    (s, n) => s + (Number.isFinite(n) ? n : 0),
    0
  );
}

/** Warnings tipo LFT (no bloquea, solo avisa) */
export function warningsLFT(extra: Record<DayKey, number>) {
  const dailyOver = (Object.entries(extra) as [DayKey, number][])
    .filter(([, h]) => h > 3)
    .map(([d, h]) => ({ day: d, hours: h }));

  const daysWithExtra = (Object.values(extra) as number[]).filter(
    (h) => h > 0
  ).length;

  return {
    dailyOver, // >3 horas extra en un día
    tooManyDays: daysWithExtra > 3, // más de 3 días con extra en la semana
  };
}

/** Costo semanal cuando capturas por día */
export function costoHorasExtraPorDiaSemana(params: {
  salarioHora: number;
  extra: Record<DayKey, number>;
}) {
  const totalSemana = sumSemana(params.extra);
  const { dobles, triples } = splitHorasExtraSemana(totalSemana);

  const costoDobles = dobles * params.salarioHora * 2;
  const costoTriples = triples * params.salarioHora * 3;

  return {
    totalSemana,
    dobles,
    triples,
    costoDobles,
    costoTriples,
    total: costoDobles + costoTriples,
  };
}

/** (Opcional) Costo semanal cuando capturas un solo número (semanal) */
export function costoHorasExtraSemana(params: {
  salarioHora: number;
  horasExtraTotales: number;
}) {
  const { dobles, triples } = splitHorasExtraSemana(params.horasExtraTotales);
  const costoDobles = dobles * params.salarioHora * 2;
  const costoTriples = triples * params.salarioHora * 3;

  return {
    dobles,
    triples,
    costoDobles,
    costoTriples,
    total: costoDobles + costoTriples,
  };
}
