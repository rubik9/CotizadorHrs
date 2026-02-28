"use client";

export function PrintButton({ label = "Imprimir" }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      style={{ border: "1px solid #ddd", borderRadius: 10, padding: "8px 12px", background: "white" }}
    >
      {label}
    </button>
  );
}
