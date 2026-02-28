"use client";

export function HoursInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
      <div style={{ fontWeight: 700 }}>Horas extra (totales por semana)</div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10 }}>
        <input
          type="number"
          min={0}
          step={0.5}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ width: 180, padding: 8, borderRadius: 10, border: "1px solid #ccc" }}
        />
        <div style={{ fontSize: 13, opacity: 0.75 }}>
          El sistema separa automáticamente: hasta 9 dobles, excedente triple.
        </div>
      </div>
    </div>
  );
}
