/** Formatos de dinero en pesos mexicanos. */

/** $12,500.00 */
export const mxn = (n: number) => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** $12,500 (sin centavos) */
export const mxn0 = (n: number) => "$" + Math.round(n).toLocaleString("es-MX");

const U = ["", "Un", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez", "Once", "Doce", "Trece", "Catorce", "Quince", "Dieciséis", "Diecisiete", "Dieciocho", "Diecinueve", "Veinte", "Veintiún", "Veintidós", "Veintitrés", "Veinticuatro", "Veinticinco", "Veintiséis", "Veintisiete", "Veintiocho", "Veintinueve"];
const D = ["", "", "", "Treinta", "Cuarenta", "Cincuenta", "Sesenta", "Setenta", "Ochenta", "Noventa"];
const C = ["", "Ciento", "Doscientos", "Trescientos", "Cuatrocientos", "Quinientos", "Seiscientos", "Setecientos", "Ochocientos", "Novecientos"];
const cien = (x: number) => {
  if (x === 0) return ""; if (x === 100) return "Cien";
  const c = Math.floor(x / 100), r = x % 100; let s = C[c];
  if (r) s += (s ? " " : "") + (r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? " y " + U[r % 10] : ""));
  return s;
};

/** Cantidad con letra, como en cheques y facturas: 12500 → "Doce Mil Quinientos Pesos 00/100 M.N." */
export const letras = (n: number) => {
  const ent = Math.floor(n), cent = Math.round((n - ent) * 100), mill = Math.floor(ent / 1e6), mil = Math.floor((ent % 1e6) / 1000), r = ent % 1000;
  let s = "";
  if (mill) s += mill === 1 ? "Un Millón" : cien(mill) + " Millones";
  if (mil) s += (s ? " " : "") + (mil === 1 ? "Mil" : cien(mil) + " Mil");
  if (r) s += (s ? " " : "") + cien(r);
  if (!s) s = "Cero";
  return `${s}${mill && !mil && !r ? " de" : ""} ${ent === 1 ? "Peso" : "Pesos"} ${String(cent).padStart(2, "0")}/100 M.N.`;
};
