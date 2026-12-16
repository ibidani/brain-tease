'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { StageParamsMap } from '@/lib/demo/config';
import type { GameEngine, GameStageProps, StageId } from '@/lib/engine/types';
import { busFacesEngine } from '@/lib/games/busFaces/engine';
import { fishTaskEngine } from '@/lib/games/fishTask/engine';
import { lostInSpaceEngine } from '@/lib/games/lostInSpace/engine';
import { missingPieceEngine } from '@/lib/games/missingPiece/engine';
import { rollingEngine } from '@/lib/games/rolling/engine';

const MissingPieceStage = dynamic(
  () =>
    import('./missing-piece/MissingPieceStage').then((mod) => mod.MissingPieceStage),
  { ssr: false },
);

const RollingStage = dynamic(
  () => import('./rolling/RollingStage').then((mod) => mod.RollingStage),
  { ssr: false },
);

const LostInSpaceStage = dynamic(
  () =>
    import('./lost-in-space/LostInSpaceStage').then((mod) => mod.LostInSpaceStage),
  { ssr: false },
);

const SwimWithTheFlowStage = dynamic(
  () =>
    import('./swim-with-the-flow/SwimWithTheFlowStage').then(
      (mod) => mod.SwimWithTheFlowStage,
    ),
  { ssr: false },
);

const FrequentPassengerStage = dynamic(
  () =>
    import('./frequent-passenger/FrequentPassengerStage').then(
      (mod) => mod.FrequentPassengerStage,
    ),
  { ssr: false },
);

export interface RegisteredGame {
  engine: GameEngine<unknown, unknown, unknown>;
  Component: ComponentType<GameStageProps<unknown, unknown, unknown>>;
}

export function registerGame<S, Input, P>(
  engine: GameEngine<S, Input, P>,
  Component: ComponentType<GameStageProps<S, Input, P>>,
): RegisteredGame {
  return {
    engine: engine as unknown as GameEngine<unknown, unknown, unknown>,
    Component: Component as unknown as ComponentType<
      GameStageProps<unknown, unknown, unknown>
    >,
  };
}

export function registerTypedGame<S, Input, K extends StageId>(
  _stageId: K,
  engine: GameEngine<S, Input, StageParamsMap[K]>,
  Component: ComponentType<GameStageProps<S, Input, StageParamsMap[K]>>,
): RegisteredGame {
  return registerGame(engine, Component);
}

export const GAME_REGISTRY: Record<StageId, RegisteredGame> = {
  'missing-piece': registerTypedGame(
    'missing-piece',
    missingPieceEngine,
    MissingPieceStage,
  ),
  rolling: registerTypedGame('rolling', rollingEngine, RollingStage),
  'lost-in-space': registerTypedGame(
    'lost-in-space',
    lostInSpaceEngine,
    LostInSpaceStage,
  ),
  'swim-with-the-flow': registerTypedGame(
    'swim-with-the-flow',
    fishTaskEngine,
    SwimWithTheFlowStage,
  ),
  'frequent-passenger': registerTypedGame(
    'frequent-passenger',
    busFacesEngine,
    FrequentPassengerStage,
  ),
};
