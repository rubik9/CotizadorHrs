export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function mxn(n: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(n);
}
