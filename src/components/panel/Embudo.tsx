const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");

/** Embudo visual: cada franja es un trapecio cuyo ancho es proporcional a las personas de ese paso. */
export function Embudo({ nombre, pasos, nota }: { nombre: string; pasos: { nombre: string; valor: number }[]; nota?: string }) {
  const max = Math.max(1, ...pasos.map((p) => p.valor));
  // La forma siempre se angosta (aunque algún paso tenga más personas que el
  // anterior, por ejemplo quien entra directo a una página); los números son los reales.
  const anchos: number[] = [];
  pasos.forEach((p, i) => {
    // escala de raíz cuadrada: los pasos chicos siguen siendo legibles
    const w = 24 + 76 * Math.sqrt(p.valor / max);
    anchos.push(i === 0 ? w : Math.min(w, anchos[i - 1]));
  });
  const n = pasos.length;
  // de tinta (#1c1c1c) a gris claro (#cfcac1)
  const color = (i: number) => {
    const t = n > 1 ? i / (n - 1) : 0;
    const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
    return `rgb(${mix(28, 207)}, ${mix(28, 202)}, ${mix(28, 193)})`;
  };
  const primero = pasos[0]?.valor ?? 0;
  const ultimo = pasos[n - 1]?.valor ?? 0;
  const ALTO = 46;
  if (pasos.every((p) => p.valor === 0)) {
    return (
      <div>
        <h4 className="text-sm font-medium">{nombre}</h4>
        <p className="mt-3 text-sm text-gris-3">Sin datos en este período.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-medium">{nombre}</h4>
        <p className="text-xs text-gris-3">
          Conversión total <span className="text-base font-medium text-tinta tabular-nums">{pct(ultimo, primero)}</span>
        </p>
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-x-4">
        {pasos.map((p, i) => {
          const arriba = anchos[i];
          const abajo = i < n - 1 ? anchos[i + 1] : arriba * 0.8;
          const izq1 = (100 - arriba) / 2;
          const izq2 = (100 - abajo) / 2;
          const oscuro = (n > 1 ? i / (n - 1) : 0) < 0.45;
          const siguiente = i < n - 1 ? pasos[i + 1].valor : null;
          return (
            <div key={p.nombre} className="contents">
              <div className="relative" style={{ height: ALTO }}>
                <div
                  className="absolute inset-0"
                  style={{
                    background: color(i),
                    clipPath: `polygon(${izq1}% 0, ${100 - izq1}% 0, ${100 - izq2}% 100%, ${izq2}% 100%)`,
                  }}
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center text-[15px] font-medium tabular-nums ${oscuro ? "text-papel" : "text-tinta"}`}
                >
                  {p.valor}
                </span>
              </div>
              <div className="flex flex-col justify-center" style={{ height: ALTO }}>
                <span className="text-sm leading-tight">{p.nombre}</span>
                {siguiente !== null && (
                  <span className="text-[11px] text-gris-3 leading-tight">
                    {p.valor > 0 ? `↓ sigue el ${pct(siguiente, p.valor)}` : "↓ —"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {nota && <p className="mt-3 text-xs text-gris-3">{nota}</p>}
    </div>
  );
}

