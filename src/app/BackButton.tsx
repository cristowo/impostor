import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** Volver reutilizable: flecha fija arriba-izquierda (requiere root `relative`). */
export function BackButton({ href = '/' }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Volver"
      className="absolute top-4 left-4 z-20 text-gray-400 hover:text-white transition-colors"
    >
      <ArrowLeft size={24} />
    </Link>
  );
}
