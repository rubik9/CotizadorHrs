// app/report/page.tsx
import { getEmployeeByNum } from "@/lib/sheets";
import { costoHorasExtraSemana, salarioHora } from "@/lib/payroll";
import { mxn, round2 } from "@/lib/money";
import { PrintButton } from "@/components/PrintButton";

type Payload = {
  horasJornada: number;
  presupuesto: number;
  items: { num: string; horasExtra?: number; extra?: Record<string, number> }[];
};

function safeParsePayload(raw: string | undefined): Payload {
  if (!raw) return { horasJornada: 8, presupuesto: 0, items: [] };
  try {
    return JSON.parse(decodeURIComponent(raw)) as Payload;
  } catch {
    return { horasJornada: 8, presupuesto: 0, items: [] };
  }
}

export default async function ReportPage({
searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const sp = await searchParams;
  const payload = safeParsePayload(sp.data);

  const rows = await Promise.all(
    payload.items.map(async (it) => {
      const emp = await getEmployeeByNum(it.num);
      if (!emp) {
        const horasExtra =
          typeof it.horasExtra === "number"
            ? it.horasExtra
            : it.extra
              ? Object.values(it.extra).reduce((s, n) => s + (Number.isFinite(n) ? n : 0), 0)
              : 0;
        return {
          num: it.num,
          nombre: "No encontrado",
          horasExtra,
          dobles: 0,
          triples: 0,
          total: 0,
          missing: true,
        };
      }

      const sh = salarioHora(emp.salarioCotizado, emp.tipoSalario, payload.horasJornada);
      const horasExtra =
        typeof it.horasExtra === "number"
          ? it.horasExtra
          : it.extra
            ? Object.values(it.extra).reduce((s, n) => s + (Number.isFinite(n) ? n : 0), 0)
            : 0;
      const calc = costoHorasExtraSemana({ salarioHora: sh, horasExtraTotales: horasExtra });

      return {
        num: emp.numeroEmpleado,
        nombre: emp.nombre,
        horasExtra,
        dobles: calc.dobles,
        triples: calc.triples,
        total: round2(calc.total),
        missing: false,
      };
    })
  );

  const totalCosto = round2(rows.reduce((s, r) => s + r.total, 0));
  const diff = round2(payload.presupuesto - totalCosto);

  return (
    <main style={{ padding: 16, maxWidth: 1000, margin: "0 auto" }}>
      <style>{`
        /* Asegura impresión limpia (sin dark mode) */
        @media print {
          html, body {
            background: #fff !important;
            color: #000 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          * { box-shadow: none !important; text-shadow: none !important; }
          table, th, td { border-color: #000 !important; }
          a { color: #000 !important; text-decoration: none !important; }
        }
      `}</style>

      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ fontSize: 22, margin: 0 }}>Reporte · Horas Extra</h1>
          <div style={{ opacity: 0.75 }}>Listo para imprimir (Ctrl/Cmd + P).</div>
        </div>
        <PrintButton />
      </div>

      <div style={{ marginTop: 16, border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
        <div><b>Horas jornada:</b> {payload.horasJornada}</div>
        <div><b>Presupuesto:</b> {mxn(round2(payload.presupuesto))}</div>
        <div><b>Total estimado:</b> {mxn(totalCosto)}</div>
        <div><b>Diferencia:</b> {mxn(diff)}</div>
      </div>

      <div style={{ marginTop: 12, border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>Detalle</div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
                <th style={{ padding: 8 }}>No.</th>
                <th style={{ padding: 8 }}>Empleado</th>
                <th style={{ padding: 8 }}>Horas extra</th>
                <th style={{ padding: 8 }}>Dobles</th>
                <th style={{ padding: 8 }}>Triples</th>
                <th style={{ padding: 8 }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.num} style={{ borderBottom: "1px solid #f1f1f1" }}>
                  <td style={{ padding: 8 }}>{r.num}</td>
                  <td style={{ padding: 8 }}>
                    {r.nombre}
                    {r.missing && (
                      <span style={{ marginLeft: 8, fontSize: 12 }}>
                        ⚠️ No se encontró en el catálogo.
                      </span>
                    )}
                  </td>
                  <td style={{ padding: 8 }}>{r.horasExtra}</td>
                  <td style={{ padding: 8 }}>{r.dobles}</td>
                  <td style={{ padding: 8 }}>{r.triples}</td>
                  <td style={{ padding: 8, fontWeight: 800 }}>{mxn(r.total)}</td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: 12, opacity: 0.7 }}>
                    No hay registros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
