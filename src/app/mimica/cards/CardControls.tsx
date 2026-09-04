import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';

interface Props {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onDraw: () => void;
}

// Mismo papel que la carta para los secundarios; el naranja de la baraja para robar.
const NAV = 'mbtn bg-[#efe9db] hover:bg-white text-[#26241f] disabled:opacity-30 disabled:cursor-not-allowed';

export function CardControls({ canPrev, canNext, onPrev, onNext, onDraw }: Props) {
  return (
    <div className="w-full max-w-sm grid grid-cols-3 gap-3">
      <button
        onClick={onPrev}
        disabled={!canPrev}
        className={`${NAV} py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-[13px]`}
      >
        <ChevronLeft size={18} /> Anterior
      </button>

      <button
        onClick={onNext}
        disabled={!canNext}
        className={`${NAV} py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-[13px]`}
      >
        Siguiente <ChevronRight size={18} />
      </button>

      <button
        onClick={onDraw}
        className="mbtn bg-[#e15a2b] hover:bg-[#f06b3a] text-white py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-[13px]"
      >
        <Shuffle size={18} /> Nueva
      </button>
    </div>
  );
}
