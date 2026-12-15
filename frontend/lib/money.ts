export function formatCedis(pesewas: number): string {
  const whole = Math.floor(pesewas / 100);
  const rest = String(pesewas % 100).padStart(2, "0");
  return `GHS${whole.toLocaleString("en-GB")}.${rest}`;
}
