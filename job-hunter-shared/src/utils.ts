export const formatDateHour = (date: string | Date): string => {
  const dateObj = new Date(date);
  return dateObj?.toLocaleString('pt-br', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
