export type SalaryType = "DIARIO" | "MENSUAL";

export type Employee = {
  numeroEmpleado: string;
  nombre: string;
  salarioCotizado: number;
  tipoSalario: SalaryType;
  depto?: string;
  puesto?: string;
};
