const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 });
export const formatPrice = (amount: number) => money.format(amount);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const hasStarted = (iso: string) => Date.parse(iso) <= Date.now();
