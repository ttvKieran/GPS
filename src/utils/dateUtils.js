import dayjs from 'dayjs';

export function formatDate(date) {
  return dayjs(date).format('DD/MM/YYYY HH:mm');
}
export function isPast(date) {
  return dayjs(date).isBefore(dayjs());
}
export function isToday(date) {
  return dayjs(date).isSame(dayjs(), 'day');
}
