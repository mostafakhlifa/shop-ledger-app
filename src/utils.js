// دوال مساعدة: تنسيق الفلوس والتواريخ + كل الحسابات بتاعة الدفتر.

export function fmt(n) {
  const v = Number(n) || 0;
  return v.toLocaleString('en-US') + ' ج.م';
}

export function fmtNum(n) {
  return (Number(n) || 0).toLocaleString('en-US');
}

export function dayKey(iso) {
  const d = new Date(iso);
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

export function monthKey(iso) {
  const d = new Date(iso);
  return d.getFullYear() + '-' + (d.getMonth() + 1);
}

export function todayKey() {
  return dayKey(new Date().toISOString());
}

export function thisMonthKey() {
  return monthKey(new Date().toISOString());
}

const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return MONTHS[m - 1] + ' ' + y;
}

export function shiftMonth(key, delta) {
  let [y, m] = key.split('-').map(Number);
  m += delta;
  while (m < 1) { m += 12; y -= 1; }
  while (m > 12) { m -= 12; y += 1; }
  return y + '-' + m;
}

export function dateLabel(iso) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + hh + ':' + mm;
}

export function dayLabel(iso) {
  const d = new Date(iso);
  return d.getDate() + ' ' + MONTHS[d.getMonth()];
}

// ربح بيعة واحدة = مجموع (سعر البيع - سعر الشراء) × الكمية لكل صنف
export function saleProfit(sale) {
  return (sale.items || []).reduce(
    (sum, it) => sum + (Number(it.price) - Number(it.buyPrice || 0)) * Number(it.qty),
    0,
  );
}

// رصيد زبون = كل مبيعاته الآجلة - كل ما دفعه (من البيعة نفسها + دفعات لاحقة)
export function customerBalance(customerId, sales, payments) {
  const owed = sales
    .filter((s) => s.customerId === customerId)
    .reduce((sum, s) => sum + (Number(s.total) - Number(s.paid || 0)), 0);
  const paid = payments
    .filter((p) => p.customerId === customerId)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  return owed - paid;
}

export function totalDebts(customers, sales, payments) {
  return customers.reduce(
    (sum, c) => sum + Math.max(0, customerBalance(c.id, sales, payments)),
    0,
  );
}

export const EXPENSE_CATEGORIES = [
  'إيجار', 'كهرباء ومياه', 'رواتب', 'مشتريات', 'مواصلات', 'أخرى',
];
