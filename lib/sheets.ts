import type { Employee } from "./employee";

const MOCK: Employee[] = [
  { numeroEmpleado: "1001", nombre: "Ana López", salarioCotizado: 550, tipoSalario: "DIARIO", depto: "Producción" },
  { numeroEmpleado: "1002", nombre: "Luis Pérez", salarioCotizado: 18000, tipoSalario: "MENSUAL", depto: "Mantenimiento" },
  { numeroEmpleado: "1003", nombre: "Karla Díaz", salarioCotizado: 620, tipoSalario: "DIARIO", depto: "Calidad" },
];

export async function getEmployees(): Promise<Employee[]> {
  return MOCK;
}

export async function getEmployeeByNum(num: string): Promise<Employee | null> {
  const all = await getEmployees();
  return all.find(e => e.numeroEmpleado === num) ?? null;
}
