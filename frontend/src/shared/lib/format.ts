// Avoid `new Date('YYYY-MM-DD')`: it is parsed as UTC and shows the previous day in Lima.
export const formatDate = (value: string): string =>
  value.slice(0, 10).split('-').reverse().join('/');