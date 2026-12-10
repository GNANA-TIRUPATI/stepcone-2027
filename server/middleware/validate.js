export function cleanStr(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(phone) {
  const digits = phone.replace(/[\s\-()+]/g, '');
  return /^\d{10,15}$/.test(digits);
}
