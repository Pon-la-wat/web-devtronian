import { useCallback, useLayoutEffect, useState } from "react";
import {
  initialState,
  pressBackspace,
  pressClear,
  pressDigit,
  pressDot,
  pressEquals,
  pressOp,
  type CalcState,
  type Op,
} from "./calc";

const OPS: { op: Op; label: string; name: string }[] = [
  { op: "/", label: "÷", name: "หาร" },
  { op: "*", label: "×", name: "คูณ" },
  { op: "-", label: "−", name: "ลบ" },
  { op: "+", label: "+", name: "บวก" },
];

export function App() {
  const [state, setState] = useState<CalcState>(initialState);

  const digit = (d: string) => setState((s) => pressDigit(s, d));
  const op = (o: Op) => setState((s) => pressOp(s, o));
  const equals = () => setState((s) => pressEquals(s));
  const backspace = () => setState((s) => pressBackspace(s));
  const clear = () => setState(pressClear());

  const onKey = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === "Enter" || k === "=") {
      // On a focused button, Enter is that button's own click.
      if (k === "Enter" && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      setState((s) => pressEquals(s));
    } else if (/^[0-9]$/.test(k)) {
      setState((s) => pressDigit(s, k));
    } else if (k === ".") {
      setState((s) => pressDot(s));
    } else if (k === "+" || k === "-" || k === "*" || k === "/") {
      e.preventDefault();
      setState((s) => pressOp(s, k));
    } else if (k === "Backspace") {
      setState((s) => pressBackspace(s));
    } else if (k === "Escape" || k === "c" || k === "C") {
      setState(pressClear());
    }
  }, []);

  // Layout effect: the keyboard works as soon as the display is on screen.
  useLayoutEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  return (
    <main className="calc">
      <h1 className="title">เครื่องคิดเลข</h1>
      <output className="display" aria-live="polite" data-error={state.error ? "true" : "false"}>
        {state.display}
      </output>
      <div className="keys">
        <button type="button" className="key fn" aria-label="C ล้างทั้งหมด" onClick={clear}>
          C
        </button>
        <button type="button" className="key fn" aria-label="ลบตัวล่าสุด" onClick={backspace}>
          ⌫
        </button>
        <span />
        <OpKey {...OPS[0]!} onPress={op} />
        {["7", "8", "9"].map((d) => (
          <button type="button" className="key" key={d} onClick={() => digit(d)}>
            {d}
          </button>
        ))}
        <OpKey {...OPS[1]!} onPress={op} />
        {["4", "5", "6"].map((d) => (
          <button type="button" className="key" key={d} onClick={() => digit(d)}>
            {d}
          </button>
        ))}
        <OpKey {...OPS[2]!} onPress={op} />
        {["1", "2", "3"].map((d) => (
          <button type="button" className="key" key={d} onClick={() => digit(d)}>
            {d}
          </button>
        ))}
        <OpKey {...OPS[3]!} onPress={op} />
        <button type="button" className="key" onClick={() => digit("0")}>
          0
        </button>
        <button type="button" className="key" aria-label="จุดทศนิยม" onClick={() => setState((s) => pressDot(s))}>
          .
        </button>
        <button type="button" className="key eq wide" aria-label="เท่ากับ" onClick={equals}>
          =
        </button>
      </div>
    </main>
  );
}

function OpKey(props: { op: Op; label: string; name: string; onPress: (o: Op) => void }) {
  return (
    <button type="button" className="key op" aria-label={props.name} onClick={() => props.onPress(props.op)}>
      {props.label}
    </button>
  );
}
