import type { Employee } from "@/lib/employee";
import Simulator from "./simulador-client";

async function getEmployees(): Promise<Employee[]> {
  const res = await fetch("http://localhost:3000/api/employees", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return data.employees ?? [];
}

export default async function Page() {
  // En dev funciona con localhost. En prod usa fetch relativo desde el client.
  const employees = await getEmployees();

  return (
    <main style={{ padding: 16, maxWidth: 1200, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Simulador Nómina · Horas Extra</h1>
      <div style={{ opacity: 0.75, marginBottom: 16 }}>
        Captura horas extra totales por semana; el sistema separa dobles/triples automáticamente.
      </div>

      <Simulator initialEmployees={employees} />
    </main>
  );
}
