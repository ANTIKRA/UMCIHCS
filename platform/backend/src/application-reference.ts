export function applicationReference(mode: 'self' | 'admin', date: string, sequence: number): string {
  if (!/^\d{6}$/.test(date) || !Number.isSafeInteger(sequence) || sequence < 1) throw new Error('Invalid application sequence');
  let group = Math.floor((sequence - 1) / 9) + 1;
  let letters = '';
  while (group > 0) {
    group--;
    letters = String.fromCharCode(65 + group % 26) + letters;
    group = Math.floor(group / 26);
  }
  return `${mode === 'self' ? 'A' : 'B'}${date}${letters}${(sequence - 1) % 9 + 1}`;
}
