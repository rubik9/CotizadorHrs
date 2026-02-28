"use client";

import { useMemo, useState } from "react";
import type { Employee } from "@/lib/employee";
import { EmployeeSearch } from "@/components/EmployeeSearch";
import { CartTable, type CartItem, type DayKey } from "@/components/CartTable";
import { SummaryCharts } from "@/components/SummaryCharts";
import Link from "next/link";

const emptyExtra: Record<DayKey, number> = {
  lun: 0,
  mar: 0,
  mie: 0,
  jue: 0,
  vie: 0,
  sab: 0,
  dom: 0,
};

export default function Simulator({ initialEmployees }: { initialEmployees: Employee[] }) {
  const [employees] = useState<Employee[]>(initialEmployees);
  const [items, setItems] = useState<CartItem[]>([]);
  const [horasJornada, setHorasJornada] = useState(8);
  const [presupuesto, setPresupuesto] = useState(0);

  const has = useMemo(() => new Set(items.map((i) => i.employee.numeroEmpleado)), [items]);

  function addEmployee(e: Employee) {
    if (has.has(e.numeroEmpleado)) return;
    setItems((prev) => [...prev, { employee: e, extra: { ...emptyExtra } }]);
  }

  function updateDay(num: string, day: DayKey, value: number) {
    const v = Math.max(0, Number.isFinite(value) ? value : 0);
    setItems((prev) =>
      prev.map((it) => {
        if (it.employee.numeroEmpleado !== num) return it;
        return { ...it, extra: { ...it.extra, [day]: v } };
      })
    );
  }

  function remove(num: string) {
    setItems((prev) => prev.filter((it) => it.employee.numeroEmpleado !== num));
  }

  // Payload para reporte
  const reportQuery = useMemo(() => {
    const payload = {
      horasJornada,
      presupuesto,
      items: items.map((i) => ({ num: i.employee.numeroEmpleado, extra: i.extra })),
    };
    return encodeURIComponent(JSON.stringify(payload));
  }, [items, horasJornada, presupuesto]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <EmployeeSearch employees={employees} onSelect={addEmployee} />

        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
          <div style={{ fontWeight: 700 }}>Parámetros</div>

          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontWeight: 600 }}>Horas por jornada</span>
              <input
                type="number"
                min={1}
                step={0.5}
                value={horasJornada}
                onChange={(e) => setHorasJornada(Number(e.target.value))}
                style={{ width: 180, padding: 8, borderRadius: 10, border: "1px solid #ccc" }}
              />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontWeight: 600 }}>Presupuesto (MXN)</span>
              <input
                type="number"
                min={0}
                step={1}
                value={presupuesto}
                onChange={(e) => setPresupuesto(Number(e.target.value))}
                style={{ width: 220, padding: 8, borderRadius: 10, border: "1px solid #ccc" }}
              />
            </label>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link
                href={`/report?data=${reportQuery}`}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 10,
                  padding: "8px 12px",
                  background: "white",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                Ver reporte imprimible
              </Link>
            </div>

            <div style={{ fontSize: 13, opacity: 0.75 }}>
              Captura horas extra por día (L–D). El sistema calcula dobles/triples automático por semana.
            </div>
          </div>
        </div>
      </div>

      <CartTable
        items={items}
        horasJornada={horasJornada}
        onUpdateDay={updateDay}
        onRemove={remove}
      />

      <SummaryCharts items={items} horasJornada={horasJornada} presupuesto={presupuesto} />
    </div>
  );
}
