interface HeaderFields {
  version?: string;
  date?: Date;
}

export const day = (date: Date) => date.toISOString().slice(0, 10);

export function headerLine({ version, date }: HeaderFields): string | null {
  return [version, date && day(date)].filter(Boolean).join(' - ') || null;
}
