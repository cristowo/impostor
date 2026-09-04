import { CATEGORY_STYLES, TEAM_COLORS, type PathCell, type Team } from '@/lib/mimica/game';

interface BoardGridProps {
  path: PathCell[];
  gridSize: number;
  pathLength: number;
  teams: Team[];
  ghost: { teamId: string; pos: number } | null;
  trail: number[];
  previewActive: boolean;
  previewStart: number;
  previewTarget: number | null;
  previewSet: Set<number>;
  emptyCellClass: string;
  surfaceClass: string;
}

function pieceSizeClass(count: number) {
  if (count <= 1) return 'w-4 h-4 lg:w-5 lg:h-5';
  if (count === 2) return 'w-3.5 h-3.5 lg:w-4 lg:h-4';
  return 'w-2.5 h-2.5 lg:w-3 lg:h-3';
}

/**
 * Render de la mesa de juego, agnóstico del tablero concreto: recibe `path` y
 * `gridSize`, así otro tablero es solo otra ruta. La lógica de juego vive en la
 * página; aquí solo se dibuja el estado.
 */
export function BoardGrid({
  path,
  gridSize,
  pathLength,
  teams,
  ghost,
  trail,
  previewActive,
  previewStart,
  previewTarget,
  previewSet,
  emptyCellClass,
  surfaceClass,
}: BoardGridProps) {
  const cellMap = new Map<string, { category: string; squareIndex: number }>();
  path.forEach((cell, i) => {
    cellMap.set(`${cell.row}-${cell.col}`, { category: cell.category, squareIndex: i + 1 });
  });

  return (
    <div
      className={`mboard ${surfaceClass} p-2.5 lg:p-3 mx-auto w-full max-w-[520px] lg:max-w-[820px] max-lg:landscape:max-w-[calc(100dvh-6rem)]`}
    >
      <div
        className="grid gap-1 lg:gap-1.5"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
      {Array.from({ length: gridSize }, (_, row) =>
        Array.from({ length: gridSize }, (_, col) => {
          const key = `${row}-${col}`;
          const cell = cellMap.get(key);
          if (!cell) {
            return <div key={key} className={`${emptyCellClass} rounded-md aspect-square`} />;
          }
          const style = CATEGORY_STYLES[cell.category as keyof typeof CATEGORY_STYLES];
          const teamsHere = teams.filter(
            (team) => team.position === cell.squareIndex && team.id !== ghost?.teamId
          );
          const isEndpoint = cell.squareIndex === 1 || cell.squareIndex === pathLength;
          const isGhostHere = ghost?.pos === cell.squareIndex;
          const isTrailHere = !isGhostHere && trail.includes(cell.squareIndex);

          const isPreviewStart = previewActive && cell.squareIndex === previewStart;
          const isPreviewTarget = previewActive && cell.squareIndex === previewTarget;
          const isPreviewRoute = previewActive && !isPreviewStart && !isPreviewTarget && previewSet.has(cell.squareIndex);
          const isDimmed = previewActive && !isPreviewStart && !isPreviewTarget && !isPreviewRoute;

          return (
            <div
              key={key}
              className={`relative rounded-md aspect-square flex items-center justify-center transition-all duration-300 ${
                isPreviewTarget
                  ? 'ring-2 ring-white scale-110 z-10'
                  : isPreviewStart
                    ? 'ring-2 ring-cyan-300 z-10'
                    : isEndpoint
                      ? 'ring-1 ring-white/70'
                      : ''
              } ${isDimmed ? 'brightness-[0.35] saturate-50' : ''}`}
              title={`Casilla ${cell.squareIndex}`}
            >
              {/* Capa de color rasgada; el contenido va encima y queda nítido. */}
              <div className={`mcell-torn absolute inset-0 rounded-md ${style.bg}`} />
              {isPreviewRoute && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white/80" />
                </div>
              )}
              {isTrailHere && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                </div>
              )}
              {isGhostHere && ghost && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-5 h-5 lg:w-6 lg:h-6 rounded-full border-2 border-white shadow-lg scale-125 transition-transform"
                    style={{ backgroundColor: TEAM_COLORS[teams.find((team) => team.id === ghost.teamId)?.colorKey ?? 'red'].piece }}
                  />
                </div>
              )}
              {teamsHere.length > 0 && (
                <div className="absolute inset-0 flex items-center justify-center gap-0.5 flex-wrap p-0.5">
                  {teamsHere.map((team) => (
                    <div
                      key={team.id}
                      className={`${pieceSizeClass(teamsHere.length)} rounded-full border border-white shadow`}
                      style={{ backgroundColor: TEAM_COLORS[team.colorKey].piece }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
          })
        )}
      </div>
    </div>
  );
}
