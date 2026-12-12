import { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export default function MathFormula({ latex, label }: { latex: string; label: string }) {
  const host = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!host.current) return;
    katex.render(latex, host.current, { throwOnError: false, trust: false, strict: "warn", output: "htmlAndMathml", displayMode: false });
    return () => { if (host.current) host.current.replaceChildren(); };
  }, [latex]);
  return <span ref={host} className="math-expression" dir="ltr" role="math" aria-label={label} />;
}
