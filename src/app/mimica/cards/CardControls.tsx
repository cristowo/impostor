import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';

interface Props {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onDraw: () => void;
}

export function CardControls({ canPrev, canNext, onPrev, onNext, onDraw }: Props) {
  return (
    <div className="w-full max-w-sm grid grid-cols-3 gap-3">
      <button
        onClick={onPrev}
        disabled={!canPrev}
        className="bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ChevronLeft size={18} /> Anterior
      </button>

      <button
        onClick={onNext}
        disabled={!canNext}
        className="bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        Siguiente <ChevronRight size={18} />
      </button>

      <button
        onClick={onDraw}
        className="bg-orange-600 hover:bg-orange-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-1.5 text-sm transition-colors"
      >
        <Shuffle size={18} /> Nueva
      </button>
    </div>
  );
}
