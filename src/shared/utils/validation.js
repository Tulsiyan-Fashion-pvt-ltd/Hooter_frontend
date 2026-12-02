
export function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

export function validateInNumber(num) {
  if (!num || typeof num !== 'string') return false;
  const numberRegex = /^\d{10}$/;
  return numberRegex.test(num.trim());
}

export function validatePincode(pin) {
  if (!pin || typeof pin !== 'string') return false;
  const pincodeRegex = /^\d{6}$/;
  return pincodeRegex.test(pin.trim());
}

export function validateName(name) {
  if (!name || typeof name !== 'string') return false;
  const nameRegex = /^[a-zA-Z\s]+$/;
  return nameRegex.test(name.trim());
}

export function validateUpc(upc) {
  if (!upc) return false;
  return /^\d{1,12}$/.test(String(upc).trim());
}

export function validateEan(ean) {
  if (!ean) return false;
  return /^\d{1,13}$/.test(String(ean).trim());
}

export function validateGtin(gtin) {
  if (!gtin) return false;
  return /^\d{1,14}$/.test(String(gtin).trim());
}

export function validateHsn(hsn) {
  if (!hsn) return false;
  return /^\d{2,8}$/.test(String(hsn).trim());
}
