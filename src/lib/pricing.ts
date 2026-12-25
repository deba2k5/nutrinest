// Delivery rules and money formatting, shared by the server (which decides) and the UI (which previews).

export const DELIVERY_FEE = 49_00;
export const FREE_DELIVERY_ABOVE = 799_00;
export const MAX_QTY_PER_ITEM = 10;

export function deliveryFee(subtotal: number) {
  return subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export function rupees(paise: number) {
  return inr.format(paise / 100);
}

export function amountToFree(subtotal: number) {
  // "Above ₹799" means at least ₹800 in practice; show the gap in whole rupees.
  return subtotal > FREE_DELIVERY_ABOVE ? 0 : FREE_DELIVERY_ABOVE + 100 - subtotal;
}
