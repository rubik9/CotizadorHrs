"use client";

import type { Employee } from "@/lib/employee";
import { mxn, round2 } from "@/lib/money";
import { salarioHora, costoHorasExtraPorDiaSemana, warningsLFT } from "@/lib/payroll";

export type DayKey = "lun" | "mar" | "mie" | "jue" | "vie" | "sab" | "dom";

export type CartItem = {
  employee: Employee;
  extra: Record<DayKey, number>;
};

const days = [
  ["lun", "Lun"],
  ["mar", "Mar"],
  ["mie", "Mié"],
  ["jue", "Jue"],
  ["vie", "Vie"],
  ["sab", "Sáb"],
  ["dom", "Dom"],
] as const;

function dayLabel(d: DayKey) {
  switch (d) {
    case "lun":
      return "Lun";
    case "mar":
      return "Mar";
    case "mie":
      return "Mié";
    case "jue":
      return "Jue";
    case "vie":
      return "Vie";
    case "sab":
      return "Sáb";
    case "dom":
      return "Dom";
  }
}

export function CartTable({
  items,
  horasJornada,
  onUpdateDay,
  onRemove,
}: {
  items: CartItem[];
  horasJornada: number;
  onUpdateDay: (numeroEmpleado: string, day: DayKey, value: number) => void;
  onRemove: (numeroEmpleado: string) => void;
}) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 10 }}>Empleados seleccionados</div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 980 }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
              <th style={{ padding: 8 }}>Empleado</th>
              <th style={{ padding: 8 }}>Salario</th>
              <th style={{ padding: 8 }}>Horas extra por día</th>
              <th style={{ padding: 8 }}>Total semana</th>
              <th style={{ padding: 8 }}>Dobles</th>
              <th style={{ padding: 8 }}>Triples</th>
              <th style={{ padding: 8 }}>Total</th>
              <th style={{ padding: 8 }}></th>
            </tr>
          </thead>

          <tbody>
            {items.map(({ employee, extra }) => {
              const sh = salarioHora(employee.salarioCotizado, employee.tipoSalario, horasJornada);
              const calc = costoHorasExtraPorDiaSemana({ salarioHora: sh, extra });
              const warn = warningsLFT(extra);

              return (
                <tr key={employee.numeroEmpleado} style={{ borderBottom: "1px solid #f1f1f1" }}>
                  <td style={{ padding: 8 }}>
                    <div style={{ fontWeight: 700 }}>
                      #{employee.numeroEmpleado} — {employee.nombre}
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.75 }}>
                      {employee.depto ?? ""} {employee.puesto ? `· ${employee.puesto}` : ""}
                    </div>
                  </td>

                  <td style={{ padding: 8 }}>
                    <div>
                      {employee.tipoSalario}: ${employee.salarioCotizado}
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.75 }}>Hora: {mxn(round2(sh))}</div>
                  </td>

                  <td style={{ padding: 8 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 64px)", gap: 6 }}>
                      {days.map(([k, label]) => (
                        <label key={k} style={{ fontSize: 11, opacity: 0.85 }}>
                          {label}
                          <input
                            type="number"
                            min={0}
                            step={0.5}
                            value={Number.isFinite(extra[k]) ? extra[k] : 0}
                            onChange={(e) => onUpdateDay(employee.numeroEmpleado, k, Number(e.target.value))}
                            style={{
                              width: 60,
                              padding: 6,
                              borderRadius: 10,
                              border: "1px solid #ccc",
                              display: "block",
                              marginTop: 4,
                            }}
                          />
                        </label>
                      ))}
                    </div>

                    {(warn.dailyOver.length > 0 || warn.tooManyDays) && (
                      <div style={{ marginTop: 8, fontSize: 12 }}>
                        {warn.dailyOver.length > 0 && (
                          <div>
                            ⚠️ Más de 3h extra en:
                            {" "}
                            {warn.dailyOver
                              .map((w) => `${dayLabel(w.day)} (${w.hours})`)
                              .join(", ")}
                          </div>
                        )}
                        {warn.tooManyDays && <div>⚠️ Más de 3 días con horas extra en la semana</div>}
                      </div>
                    )}
                  </td>

                  <td style={{ padding: 8 }}>{calc.totalSemana}</td>
                  <td style={{ padding: 8 }}>{calc.dobles}</td>
                  <td style={{ padding: 8 }}>{calc.triples}</td>

                  <td style={{ padding: 8, fontWeight: 800 }}>{mxn(round2(calc.total))}</td>

                  <td style={{ padding: 8 }}>
                    <button
                      onClick={() => onRemove(employee.numeroEmpleado)}
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: 10,
                        padding: "6px 10px",
                        background: "white",
                        cursor: "pointer",
                      }}
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}

            {items.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: 12, opacity: 0.7 }}>
                  Aún no agregas empleados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
