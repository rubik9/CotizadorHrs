"use client";

import { useMemo, useState } from "react";
import type { Employee } from "@/lib/employee";

export function EmployeeSearch({
  employees,
  onSelect,
}: {
  employees: Employee[];
  onSelect: (e: Employee) => void;
}) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return employees.slice(0, 25);
    return employees
      .filter(e =>
        e.numeroEmpleado.toLowerCase().includes(s) ||
        e.nombre.toLowerCase().includes(s) ||
        (e.depto ?? "").toLowerCase().includes(s)
      )
      .slice(0, 25);
  }, [q, employees]);

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <label style={{ fontWeight: 600 }}>Buscar empleado</label>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="No. empleado / nombre / depto"
          style={{ flex: 1, padding: 8, borderRadius: 10, border: "1px solid #ccc" }}
        />
      </div>

      <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
        {filtered.map((e) => (
          <button
            key={e.numeroEmpleado}
            onClick={() => onSelect(e)}
            style={{
              textAlign: "left",
              padding: 10,
              borderRadius: 12,
              border: "1px solid #e6e6e6",
              background: "white",
              cursor: "pointer",
            }}
          >
            <div style={{ fontWeight: 700 }}>
              #{e.numeroEmpleado} — {e.nombre}
            </div>
            <div style={{ opacity: 0.8, fontSize: 13 }}>
              {e.depto ? `${e.depto} · ` : ""}
              {e.tipoSalario} · ${e.salarioCotizado}
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 10, opacity: 0.7 }}>Sin resultados.</div>
        )}
      </div>
    </div>
  );
}
