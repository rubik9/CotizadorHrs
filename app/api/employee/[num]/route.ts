import { NextResponse } from "next/server";
import { getEmployeeByNum } from "@/lib/sheets";

export async function GET(_: Request, { params }: { params: { num: string } }) {
  const employee = await getEmployeeByNum(params.num);
  if (!employee) return NextResponse.json({ error: "Empleado no encontrado" }, { status: 404 });
  return NextResponse.json({ employee });
}
