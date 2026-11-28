export type Op = "+" | "-" | "*" | "/";

export interface CalcState {
  display: string;
  acc: number | null;
  op: Op | null;
  /** The next digit starts a new number instead of appending. */
  fresh: boolean;
  error: string | null;
}

export const DIV_ZERO_MESSAGE = "หารด้วยศูนย์ไม่ได้";
const MAX_DIGITS = 15;

export const initialState: CalcState = {
  display: "0",
  acc: null,
  op: null,
  fresh: false,
  error: null,
};

export const OVERFLOW_MESSAGE = "ตัวเลขใหญ่เกินไป";

/** Plain decimal text (never exponent notation), or null when it cannot be shown. */
function format(n: number): string | null {
  if (!Number.isFinite(n) || Math.abs(n) >= 1e15) return null;
  const rounded = Number(n.toPrecision(12));
  const text = String(rounded);
  if (!text.includes("e")) return text;
  const fixed = rounded.toFixed(12).replace(/\.?0+$/, "");
  return fixed === "-0" || fixed === "" ? "0" : fixed;
}

function apply(a: number, op: Op, b: number): number | null {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? null : a / b;
  }
}

function fail(message: string = DIV_ZERO_MESSAGE): CalcState {
  return { display: message, acc: null, op: null, fresh: true, error: message };
}

export function pressDigit(s: CalcState, d: string): CalcState {
  if (s.error) return s;
  if (s.fresh || s.display === "0") return { ...s, display: d, fresh: false };
  if (s.display.replace(/[-.]/g, "").length >= MAX_DIGITS) return s;
  return { ...s, display: s.display + d };
}

export function pressDot(s: CalcState): CalcState {
  if (s.error) return s;
  if (s.fresh) return { ...s, display: "0.", fresh: false };
  if (s.display.includes(".")) return s;
  return { ...s, display: s.display + "." };
}

export function pressOp(s: CalcState, op: Op): CalcState {
  if (s.error) return s;
  if (s.op && s.fresh) return { ...s, op };
  if (s.op && s.acc !== null) {
    const r = apply(s.acc, s.op, Number(s.display));
    if (r === null) return fail();
    const text = format(r);
    if (text === null) return fail(OVERFLOW_MESSAGE);
    return { display: text, acc: Number(text), op, fresh: true, error: null };
  }
  return { ...s, acc: Number(s.display), op, fresh: true };
}

export function pressEquals(s: CalcState): CalcState {
  if (s.error || !s.op || s.acc === null) return s;
  const r = apply(s.acc, s.op, Number(s.display));
  if (r === null) return fail();
  const text = format(r);
  if (text === null) return fail(OVERFLOW_MESSAGE);
  return { display: text, acc: null, op: null, fresh: true, error: null };
}

/** Deletes the last typed character. A computed result (or a number just
 * finished by an operator) is not being typed, so it is left unchanged; use C. */
export function pressBackspace(s: CalcState): CalcState {
  if (s.error || s.fresh) return s;
  const next = s.display.slice(0, -1);
  return { ...s, display: next === "" || next === "-" ? "0" : next };
}

export function pressClear(): CalcState {
  return initialState;
}
