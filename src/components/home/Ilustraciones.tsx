/**
 * Ilustraciones técnicas de Glasspot: trazo negro uniforme sobre cuadrícula
 * tenue, figuras sin rasgos. Todas comparten el mismo lienzo (240 × 180).
 */

type P = { className?: string; titulo: string };

function Lienzo({ className, titulo, children }: P & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 240 180" role="img" aria-label={titulo} className={className}>
      <defs>
        <pattern id="gl-grid" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0H0V12" fill="none" stroke="#DFDFD8" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="240" height="180" fill="#F4F4EF" />
      <rect width="240" height="180" fill="url(#gl-grid)" />
      <g fill="none" stroke="#171717" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

/* ───────── piezas ───────── */

function Mesa({ y = 118, x1 = 40, x2 = 200 }: { y?: number; x1?: number; x2?: number }) {
  return (
    <>
      <path d={`M${x1} ${y}H${x2}`} strokeWidth="3" />
      <path d={`M${x1 + 10} ${y}V162M${x2 - 10} ${y}V162`} />
    </>
  );
}

/** Notebook abierta con la base apoyada en (x, y). */
function Notebook({ x, y, w = 40 }: { x: number; y: number; w?: number }) {
  return (
    <>
      <path d={`M${x} ${y}H${x + w}`} strokeWidth="3" />
      <path d={`M${x + 4} ${y}L${x + 10} ${y - w * 0.62}H${x + w - 2}L${x + w - 6} ${y}`} />
    </>
  );
}

/** Ventana con marco y vidrio (vista frontal lateral). */
function Ventana({ x = 150, y = 20, w = 70, h = 140 }: { x?: number; y?: number; w?: number; h?: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="2" />
      <path d={`M${x + w / 2} ${y}V${y + h}`} strokeWidth="1.6" />
      <path d={`M${x + 8} ${y + 16}L${x + 22} ${y + 6}M${x + 8} ${y + 30}L${x + 30} ${y + 14}`} strokeWidth="1.2" opacity="0.45" />
    </>
  );
}

/** Escritorio Glasspot de perfil, pegado al vidrio en x (tapa hacia la izquierda). */
function Glasspot({ x, y, largo = 46, plegado = false }: { x: number; y: number; largo?: number; plegado?: boolean }) {
  return plegado ? (
    <>
      <circle cx={x - 5} cy={y + 8} r="6" strokeWidth="2.2" />
      <path d={`M${x - 11} ${y - 4}V${y + 40}`} strokeWidth="3.2" />
    </>
  ) : (
    <>
      <path d={`M${x} ${y}H${x - largo}`} strokeWidth="3.2" />
      <path d={`M${x - 3} ${y}L${x - 16} ${y + 14}`} strokeWidth="2" />
      <circle cx={x - 5} cy={y + 14} r="6" strokeWidth="2.2" />
    </>
  );
}

/* ───────── figuras ───────── */

function FiguraSentada({ x = 70 }: { x?: number }) {
  // silla + figura mirando a la derecha
  return (
    <>
      <circle cx={x} cy={62} r="9" />
      <path d={`M${x} 71L${x - 4} 110`} />
      <path d={`M${x - 2} 82L${x + 18} 96L${x + 32} 112`} />
      <path d={`M${x - 4} 110H${x + 22}L${x + 24} 158`} />
      {/* silla */}
      <path d={`M${x - 16} 80V158M${x - 16} 114H${x + 14}M${x + 12} 114V158`} strokeWidth="2" />
    </>
  );
}

function FiguraDePie({ x = 110 }: { x?: number }) {
  return (
    <>
      <circle cx={x} cy={36} r="9" />
      <path d={`M${x} 45V100`} />
      <path d={`M${x} 58L${x + 18} 74L${x + 34} 76`} />
      <path d={`M${x} 100L${x - 6} 158M${x} 100L${x + 8} 158`} />
    </>
  );
}

function FiguraEnMovimiento({ x = 120 }: { x?: number }) {
  return (
    <>
      <circle cx={x + 6} cy={34} r="9" />
      <path d={`M${x + 4} 43L${x - 2} 98`} />
      <path d={`M${x + 2} 56L${x - 22} 40M${x + 2} 56L${x + 28} 34`} />
      <path d={`M${x - 2} 98L${x - 26} 156M${x - 2} 98L${x + 20} 124L${x + 30} 156`} />
      <path d={`M${x - 54} 84H${x - 38}M${x - 58} 96H${x - 44}`} strokeWidth="1.6" opacity="0.5" />
    </>
  );
}

/* ───────── ilustraciones públicas ───────── */

export function CajaDeZapatos(p: P) {
  return (
    <Lienzo {...p}>
      <Mesa />
      <rect x="86" y="88" width="68" height="30" rx="1.5" />
      <path d="M84 96H156" strokeWidth="1.6" />
      <Notebook x={98} y={88} />
    </Lienzo>
  );
}

export function LibrosApilados(p: P) {
  return (
    <Lienzo {...p}>
      <Mesa />
      <rect x="82" y="106" width="76" height="12" rx="1.5" />
      <rect x="88" y="94" width="66" height="12" rx="1.5" />
      <rect x="84" y="82" width="70" height="12" rx="1.5" />
      <path d="M150 106V118M146 94V106" strokeWidth="1.4" />
      <Notebook x={98} y={82} />
    </Lienzo>
  );
}

export function LaMesada(p: P) {
  return (
    <Lienzo {...p}>
      <path d="M30 92H210" strokeWidth="3" />
      <rect x="36" y="92" width="168" height="70" rx="1.5" />
      <path d="M92 92V162M148 92V162M84 120V132M100 120V132M156 120V132" strokeWidth="1.6" />
      <Notebook x={108} y={92} />
      <path d="M172 92V80H192V92M168 80H196" strokeWidth="2" />
    </Lienzo>
  );
}

export function Sentate(p: P) {
  return (
    <Lienzo {...p}>
      <FiguraSentada x={78} />
      <path d="M112 112H200" strokeWidth="3" />
      <path d="M120 112V162M192 112V162" />
      <Notebook x={128} y={112} w={36} />
    </Lienzo>
  );
}

export function Levantate(p: P) {
  return (
    <Lienzo {...p}>
      <Ventana x={168} y={16} w={56} h={148} />
      <Glasspot x={168} y={78} largo={40} />
      <Notebook x={132} y={78} w={30} />
      <FiguraDePie x={102} />
    </Lienzo>
  );
}

export function Movete(p: P) {
  return (
    <Lienzo {...p}>
      <FiguraEnMovimiento x={124} />
    </Lienzo>
  );
}

/** Antes: preparar cada vez (pila improvisada sobre la mesa). */
export function PrepararCadaVez(p: P) {
  return (
    <Lienzo {...p}>
      <Mesa />
      <rect x="92" y="98" width="58" height="20" rx="1.5" />
      <rect x="98" y="84" width="48" height="14" rx="1.5" />
      <Notebook x={102} y={84} w={36} />
      <path d="M184 60a18 18 0 1 1-10-14" strokeWidth="1.8" />
      <path d="M176 40l-2 7 7 1" strokeWidth="1.8" />
    </Lienzo>
  );
}

/** Ahora: desplegar y empezar (Glasspot en la ventana). */
export function DesplegarYEmpezar(p: P) {
  return (
    <Lienzo {...p}>
      <Ventana x={140} y={16} w={80} h={148} />
      <Glasspot x={140} y={82} largo={62} />
      <Notebook x={88} y={82} w={40} />
    </Lienzo>
  );
}

/** Plegado y con la cortina cerrada. */
export function PlegadoConCortina(p: P) {
  return (
    <Lienzo {...p}>
      <Ventana x={120} y={16} w={90} h={148} />
      <Glasspot x={120} y={74} plegado />
      <path d="M96 12H222" strokeWidth="2" />
      <path d="M104 14V166M110 14V166" strokeWidth="1.4" opacity="0.6" />
    </Lienzo>
  );
}

/** Luz natural y vista: sol sobre la ventana. */
export function CambiaDePaisaje(p: P) {
  return (
    <Lienzo {...p}>
      <Ventana x={120} y={16} w={90} h={148} />
      <circle cx="178" cy="46" r="10" strokeWidth="2" />
      <path d="M178 28v-6M178 70v-6M196 46h6M154 46h6M190 34l4-4M162 62l-4 4M190 58l4 4M162 30l4 4" strokeWidth="1.6" />
      <path d="M128 130l20-22 16 14 18-26 22 34" strokeWidth="1.8" />
      <Glasspot x={120} y={84} largo={50} />
      <Notebook x={74} y={84} w={34} />
    </Lienzo>
  );
}
