"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie } from "recharts";
import type { CartItem } from "./CartTable";
import { salarioHora, costoHorasExtraPorDiaSemana, sumSemana, splitHorasExtraSemana } from "@/lib/payroll";
import { mxn, round2 } from "@/lib/money";

export function SummaryCharts({
  items,
  horasJornada,
  presupuesto,
}: {
  items: CartItem[];
  horasJornada: number;
  presupuesto: number;
}) {
  // Data por empleado
  const rows = items.map(({ employee, extra }) => {
    const sh = salarioHora(employee.salarioCotizado, employee.tipoSalario, horasJornada);
    const calc = costoHorasExtraPorDiaSemana({ salarioHora: sh, extra });

    return {
      key: employee.numeroEmpleado,
      name: `${employee.numeroEmpleado}`,
      empleado: employee.nombre,
      total: round2(calc.total),
    };
  });

  const totalCosto = round2(rows.reduce((s, r) => s + r.total, 0));
  const diff = round2(presupuesto - totalCosto);

  // Totales globales de horas extra (para pie)
  const totalExtraGlobal = items.reduce((s, it) => s + sumSemana(it.extra), 0);
  const splitGlobal = splitHorasExtraSemana(totalExtraGlobal);

  const pieData = [
    { name: "Horas a DOBLE", value: splitGlobal.dobles },
    { name: "Horas a TRIPLE", value: splitGlobal.triples },
  ];

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
        <div style={{ fontWeight: 800 }}>Resumen</div>
        <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
          <div>
            <b>Total costo:</b> {mxn(totalCosto)}
          </div>
          <div>
            <b>Presupuesto:</b> {mxn(round2(presupuesto))}
          </div>
          <div>
            <b>Diferencia:</b> {mxn(diff)}
          </div>
          <div>
            <b>Horas a doble:</b> {splitGlobal.dobles}
          </div>
          <div>
            <b>Horas a triple:</b> {splitGlobal.triples}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 12 }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, height: 320 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Costo por empleado</div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v: any) => mxn(Number(v))} />
              <Bar dataKey="total" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, height: 320 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Horas a doble vs triple (global)</div>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip />
              <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
