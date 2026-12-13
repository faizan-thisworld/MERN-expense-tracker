const CURRENCY = 'INR';
const formatter = new Intl.NumberFormat(undefined, { style: 'currency', currency: CURRENCY });

export const toMinor = (value) => Math.round(Number(value) * 100);
export const formatMoney = (minor) => formatter.format(minor / 100);
