// src/utils/helper.js

// --- 1. STRICT IRAQ TIMEZONE HANDLING ---
export const getIraqDate = () => {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Baghdad",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  // en-GB formats as DD/MM/YYYY natively
  return formatter.format(new Date());
};

export const getUnixTimestamp = () => {
  return new Date().getTime(); // Standard JS timestamp for Redux (API handles BigInt)
};

// --- 2. UNIT CONVERSION (The Math Fix) ---
export const UNIT_CONVERSION = {
  لیتر: 1,
  litre: 1,
  l: 1,
  بەرمیل: 160,
  barrel: 160,
  bbl: 160,
};

export const normalizeQuantityToLiters = (qty, unit) => {
  const factor = UNIT_CONVERSION[String(unit).toLowerCase()] || 1;
  return Number(qty) * factor;
};

// --- 3. PAYMENT STATUS NORMALIZATION (Matches Prisma) ---
export const normalizePaymentStatus = (status, paidAmount, totalAmount) => {
  const numPaid = Number(paidAmount) || 0;
  const numTotal = Number(totalAmount) || 0;

  if (numPaid >= numTotal && numTotal > 0) return "full_paid";
  if (numPaid > 0 && numPaid < numTotal) return "partial";
  return "not_paid";
};

// --- 4. GLOBAL DEBT CALCULATOR ---
export const calculateCustomerDebt = (customerId, allTransactions) => {
  const customerTxs = allTransactions.filter(
    (t) => t.customerId === customerId,
  );
  return customerTxs.reduce((sum, tx) => {
    const owed = Number(tx.totalAmount) - Number(tx.paidAmount || 0);
    return sum + owed;
  }, 0);
};

// --- 5. DUPLICATE TRANSACTION CHECKER ---
export const isDuplicateTransaction = (newTx, existingTransactions) => {
  const newTotal = Number(newTx.totalAmount || newTx.total || 0);
  const newUnix = Number(newTx.dateUnix || 0);
  return existingTransactions.some((tx) => {
    const sameCustomer = tx.customerId === newTx.customerId;
    const sameAmount = Number(tx.totalAmount || tx.total || 0) === newTotal;
    // If they made the exact same transaction within the last 60 seconds (60000ms)
    const txUnix = Number(tx.dateUnix || 0);
    const withinOneMinute = Math.abs(txUnix - newUnix) < 60000;

    return sameCustomer && sameAmount && withinOneMinute;
  });
};

// --- 6. TEXT NORMALIZERS (Unchanged) ---
export const toLatinDigits = (s) =>
  String(s)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[^\d.]/g, "");

export const normSpaces = (s) => (s || "").replace(/\s+/g, " ").trim();
export const normProduct = (s) => normSpaces(s);
export const normUnit = (s) => (/بەرمیل|barrel/i.test(s) ? "بەرمیل" : "لیتر");
export const makeKey = (p, b, u) =>
  [normProduct(p), normSpaces(b), normUnit(u)].join("|");
