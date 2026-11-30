export function parseInventoryLine(line: unknown): { name: string; quantity: number } | null;
export function formatInventoryLine(name: string, quantity: number): string;
