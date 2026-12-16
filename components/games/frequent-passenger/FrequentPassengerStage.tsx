'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { Check, Megaphone, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { BusFacesParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import type { GameStageProps } from '@/lib/engine/types';
import {
  VARIANT_CYCLE_MS,
  WORLD_WIDTH,
  seatWorldX,
  type BusFacesInput,
  type BusFacesState,
} from '@/lib/games/busFaces/engine';
import {
  FACE_SPECS,
  getFaceSpec,
  type FaceVariant,
} from '@/lib/games/busFaces/faces';
import { cn } from '@/lib/utils';
import { FaceAvatar } from './FaceAvatar';

function resolveSpec(faceId: string) {
  return getFaceSpec(faceId) ?? FACE_SPECS[0]!;
}

function useWorldMetrics(ref: RefObject<HTMLDivElement | null>): {
  scale: number;
  viewportWidth: number;
} {
  const [metrics, setMetrics] = useState({ scale: 1, viewportWidth: WORLD_WIDTH });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width > 0 && height > 0) {
        // Keep passengers ≥44px tall and avatars clearly recognizable even on 360px portrait phones.
        const widthScale = width / WORLD_WIDTH;
        const mobileFloor = Math.min(0.62, height / 280);
        const scale = Math.min(1, Math.max(widthScale, mobileFloor));
        setMetrics({ scale, viewportWidth: width });
      }
    };

    update();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(element);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref]);

  return metrics;
}

function CityBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1280 400"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="fp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#69BFFF" />
          <stop offset="60%" stopColor="#BDECFF" />
          <stop offset="100%" stopColor="#EBFAFF" />
        </linearGradient>
      </defs>
      <rect width="1280" height="400" fill="url(#fp-sky)" />

      {/* Sun */}
      <circle cx="1118" cy="72" r="58" fill="#FFE680" opacity="0.25" />
      <circle cx="1118" cy="72" r="42" fill="#FFE680" opacity="0.95" />

      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.92">
        <ellipse cx="216" cy="82" rx="64" ry="20" />
        <ellipse cx="252" cy="68" rx="42" ry="22" />
        <ellipse cx="182" cy="72" rx="34" ry="17" />
        <ellipse cx="722" cy="66" rx="52" ry="17" />
        <ellipse cx="750" cy="54" rx="34" ry="18" />
        <ellipse cx="694" cy="57" rx="28" ry="15" />
        <ellipse cx="986" cy="126" rx="46" ry="15" />
        <ellipse cx="1012" cy="116" rx="30" ry="15" />
        <ellipse cx="470" cy="116" rx="38" ry="12" />
        <ellipse cx="494" cy="108" rx="24" ry="12" />
      </g>

      {/* Distant skyline */}
      <g fill="#A9D3EF" opacity="0.88">
        <rect x="0" y="152" width="92" height="168" />
        <rect x="102" y="122" width="80" height="198" />
        <rect x="192" y="172" width="70" height="148" />
        <rect x="282" y="136" width="96" height="184" />
        <rect x="400" y="182" width="82" height="138" />
        <rect x="520" y="126" width="72" height="194" />
        <rect x="602" y="166" width="112" height="154" />
        <rect x="742" y="116" width="76" height="204" />
        <rect x="842" y="152" width="86" height="168" />
        <rect x="962" y="132" width="72" height="188" />
        <rect x="1052" y="172" width="96" height="148" />
        <rect x="1164" y="142" width="116" height="178" />
      </g>

      {/* Mid skyline */}
      <g>
        <rect x="44" y="206" width="112" height="128" fill="#6FA8CF" />
        <g fill="#C5E7FA" opacity="0.78">
          {[226, 250, 274, 298].map((y) =>
            [58, 82, 106, 130].map((x) => (
              <rect key={`a-${x}-${y}`} x={x} y={y} width="14" height="12" rx="2" />
            )),
          )}
        </g>
        <rect x="334" y="190" width="122" height="144" fill="#5E99C5" />
        <g fill="#C5E7FA" opacity="0.72">
          {[204, 228, 252, 276, 300].map((y) =>
            [348, 374, 400, 426].map((x) => (
              <rect key={`b-${x}-${y}`} x={x} y={y} width="16" height="12" rx="2" />
            )),
          )}
        </g>
        <rect x="562" y="214" width="94" height="120" fill="#7BB3D9" />
        <g fill="#D3ECFA" opacity="0.7">
          {[228, 252, 276, 300].map((y) =>
            [574, 598, 622].map((x) => (
              <rect key={`c-${x}-${y}`} x={x} y={y} width="14" height="12" rx="2" />
            )),
          )}
        </g>
        <rect x="900" y="194" width="124" height="140" fill="#5E99C5" />
        <g fill="#C5E7FA" opacity="0.72">
          {[208, 232, 256, 280, 304].map((y) =>
            [914, 940, 966, 992].map((x) => (
              <rect key={`d-${x}-${y}`} x={x} y={y} width="16" height="12" rx="2" />
            )),
          )}
        </g>
        <rect x="1082" y="216" width="140" height="118" fill="#6FA8CF" />
        <g fill="#C5E7FA" opacity="0.75">
          {[230, 254, 278, 302].map((y) =>
            [1096, 1122, 1148, 1174, 1200].map((x) => (
              <rect key={`e-${x}-${y}`} x={x} y={y} width="15" height="12" rx="2" />
            )),
          )}
        </g>
      </g>

      {/* Sidewalk / ground base */}
      <rect x="0" y="314" width="1280" height="86" fill="#E8EEF5" />
      <rect x="0" y="314" width="1280" height="6" fill="#CBD6E3" />

      {/* Rust trees */}
      <g>
        <rect x="86" y="244" width="13" height="74" rx="4" fill="#8A4B2A" />
        <circle cx="92" cy="240" r="35" fill="#C96F4A" />
        <circle cx="64" cy="256" r="24" fill="#BB5F3D" />
        <circle cx="122" cy="252" r="26" fill="#D47A50" />
        <circle cx="92" cy="214" r="23" fill="#DA8458" />
        <circle cx="82" cy="228" r="12" fill="#E39A70" opacity="0.6" />

        <rect x="1200" y="238" width="13" height="80" rx="4" fill="#8A4B2A" />
        <circle cx="1206" cy="234" r="37" fill="#BD623D" />
        <circle cx="1176" cy="250" r="24" fill="#A9522F" />
        <circle cx="1236" cy="246" r="25" fill="#D47A50" />
        <circle cx="1206" cy="206" r="23" fill="#DA8458" />
        <circle cx="1196" cy="222" r="11" fill="#E8A57D" opacity="0.55" />

        <ellipse cx="470" cy="312" rx="46" ry="14" fill="#C96F4A" />
        <ellipse cx="500" cy="308" rx="26" ry="12" fill="#DA8458" />
      </g>

      {/* Teal bus shelter */}
      <g>
        <rect x="192" y="232" width="136" height="80" rx="7" fill="#CDEFF2" opacity="0.72" stroke="#2E8C99" strokeWidth="4" />
        <rect x="172" y="216" width="182" height="16" rx="8" fill="#2E8C99" />
        <rect x="178" y="218" width="170" height="5" rx="2.5" fill="#5DBBC6" opacity="0.8" />
        <rect x="182" y="232" width="9" height="82" rx="3" fill="#257A86" />
        <rect x="330" y="232" width="9" height="82" rx="3" fill="#257A86" />
        <rect x="336" y="244" width="30" height="68" rx="5" fill="#1F7A86" />
        <rect x="342" y="252" width="18" height="30" rx="3" fill="#9FE3E8" opacity="0.75" />
        <rect x="206" y="270" width="102" height="7" rx="3.5" fill="#C98A5B" />
        <rect x="206" y="284" width="102" height="10" rx="4" fill="#B9794C" />
        <rect x="216" y="294" width="7" height="20" rx="2" fill="#8A5A36" />
        <rect x="292" y="294" width="7" height="20" rx="2" fill="#8A5A36" />
      </g>

      {/* Street sign */}
      <g>
        <rect x="1016" y="168" width="8" height="146" rx="4" fill="#5C6C7E" />
        <rect x="974" y="146" width="92" height="38" rx="9" fill="#1F6F8B" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M988 158 H1048" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M988 168 H1030" stroke="#E6F7FF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        <circle cx="1024" cy="204" r="8" fill="#FFFFFF" stroke="#1F6F8B" strokeWidth="3" />
        <rect x="1020" y="201" width="8" height="7" rx="2" fill="#1F6F8B" />
      </g>
    </svg>
  );
}

function TutorialIntroModal({
  step,
  dispatch,
}: {
  step: 'intro1' | 'intro2';
  dispatch: (action: BusFacesInput) => void;
}) {
  const copy = COPY.games.busFaces;
  return (
    <Modal
      open
      title={COPY.common.newChallengeBadge}
      maxWidthClass="max-w-[640px]"
      badge={
        <span className="inline-flex items-center gap-2 rounded-full bg-[#2151C7] px-4 py-1.5 text-sm font-bold text-white">
          <Megaphone aria-hidden="true" className="h-4 w-4" />
          {COPY.common.newChallengeBadge}
        </span>
      }
    >
      <p className="text-center font-medium leading-relaxed text-[var(--ink-on-light)]">
        {step === 'intro1' ? copy.tutorialIntro1 : copy.tutorialIntro2}
      </p>
      <div className="mt-7 flex justify-center">
        <Button
          size="lg"
          onClick={() => dispatch({ type: 'tutorial-continue' })}
          className="min-w-[150px]"
        >
          {COPY.common.continueCta}
        </Button>
      </div>
    </Modal>
  );
}

function RememberView({
  state,
  dispatch,
}: {
  state: BusFacesState;
  dispatch: (action: BusFacesInput) => void;
}) {
  const specs = state.targets.map((faceId) => resolveSpec(faceId));

  return (
    <div
      data-testid="remember-view"
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden"
    >
      <CityBackdrop />
      <div className="relative z-10 flex max-w-[94%] flex-col items-center gap-[clamp(10px,2.4vh,22px)] rounded-[28px] border border-white/70 bg-white/[0.88] px-[clamp(16px,4vw,44px)] py-[clamp(12px,2.6vh,28px)] shadow-[0_18px_50px_rgba(20,60,120,0.22)] backdrop-blur-sm">
        <h2 className="bt-scaled-xl text-center font-extrabold text-[#1B2B6B]">
          {COPY.games.busFaces.rememberTitle}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-[clamp(12px,2.4vw,28px)]">
          {specs.map((spec) => (
            <div
              key={spec.id}
              data-face-id={spec.id}
              role="img"
              aria-label={spec.label}
              className="flex aspect-square h-[clamp(96px,min(12vw,24vh),144px)] w-[clamp(96px,min(12vw,24vh),144px)] items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-[#F4F8FF] shadow-[0_10px_24px_rgba(27,43,107,0.18)] ring-1 ring-[#BBD6F5]"
            >
              <FaceAvatar faceId={spec.id} variant={0} className="h-full w-full" />
            </div>
          ))}
        </div>
        <Button
          size="lg"
          onClick={() => dispatch({ type: 'confirm-remember' })}
          className="min-h-[48px] min-w-[190px] px-6 py-2 text-base"
        >
          {COPY.games.busFaces.rememberedBtn}
        </Button>
      </div>
    </div>
  );
}

function BusArt({
  busWidth,
  seatCenters,
  wheelAngle,
}: {
  busWidth: number;
  seatCenters: readonly number[];
  wheelAngle: number;
}) {
  const wheels = [152, busWidth - 168];

  return (
    <svg
      viewBox={`0 0 ${busWidth} 210`}
      width={busWidth}
      height={210}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx={busWidth / 2}
        cy="202"
        rx={Math.max(60, busWidth / 2 - 24)}
        ry="6"
        fill="rgba(18, 42, 74, 0.22)"
      />

      {/* Two-axle red city bus body */}
      <rect
        x="6"
        y="12"
        width={busWidth - 12}
        height="158"
        rx="28"
        fill="#DF3B3B"
        stroke="#A81F2C"
        strokeWidth="3"
      />
      <rect x="18" y="18" width={busWidth - 36} height="14" rx="7" fill="#F4655F" opacity="0.8" />
      <rect x="12" y="140" width={busWidth - 24} height="24" rx="11" fill="#B92531" />
      <rect x="16" y="133" width={busWidth - 32} height="6" rx="3" fill="#FFE9E9" opacity="0.88" />

      {/* Bumpers & lights */}
      <rect x="6" y="150" width="42" height="14" rx="7" fill="#4B5468" />
      <rect x={busWidth - 48} y="150" width="42" height="14" rx="7" fill="#4B5468" />
      <circle cx="24" cy="126" r="7.5" fill="#FFE27A" stroke="#C69B1F" strokeWidth="2" />
      <circle cx={busWidth - 22} cy="124" r="6" fill="#FFC7C7" stroke="#A81F2C" strokeWidth="1.5" />

      {/* Route board */}
      <rect x="52" y="20" width="134" height="18" rx="9" fill="#1F2740" />
      <text
        x="119"
        y="33.5"
        textAnchor="middle"
        fontSize="13"
        fontWeight={800}
        fill="#FFD84D"
        fontFamily="var(--font-rubik), Rubik, system-ui, sans-serif"
      >
        5
      </text>

      {/* Front windshield */}
      <rect x="28" y="44" width="196" height="78" rx="16" fill="#BFE8FF" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M44 112 L104 54 L126 54 L66 112 Z" fill="#FFFFFF" opacity="0.32" />
      <path d="M150 58 L198 58" stroke="#FFFFFF" strokeWidth="3" opacity="0.4" strokeLinecap="round" />
      <path d="M28 128 L12 141" stroke="#4B5468" strokeWidth="4" strokeLinecap="round" />
      <circle cx="11" cy="142" r="5" fill="#4B5468" />

      {/* Rear vents */}
      <rect x={busWidth - 112} y="44" width="68" height="64" rx="12" fill="#C92C38" opacity="0.55" />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={busWidth - 100}
          y={54 + i * 16}
          width="44"
          height="5"
          rx="2.5"
          fill="#F79A9A"
          opacity="0.6"
        />
      ))}

      {/* Passenger windows */}
      {seatCenters.map((centerX) => (
        <g key={centerX}>
          <rect
            x={centerX - 100}
            y="26"
            width="200"
            height="118"
            rx="20"
            fill="#D6F2FF"
            stroke="#FFFFFF"
            strokeWidth="5"
          />
          <rect
            x={centerX - 88}
            y="32"
            width="176"
            height="26"
            rx="12"
            fill="#FFFFFF"
            opacity="0.3"
          />
        </g>
      ))}

      {/* Wheels */}
      {wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="174" r="27" fill="#7E1A24" />
          <circle cx={cx} cy="178" r="22" fill="#252D43" stroke="#161C2E" strokeWidth="3" />
          <g transform={`rotate(${wheelAngle} ${cx} 178)`}>
            <circle cx={cx} cy="178" r="10" fill="#C9D4E8" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={cx}
                  y1={178}
                  x2={cx + Math.cos(rad) * 18}
                  y2={178 + Math.sin(rad) * 18}
                  stroke="#4C5876"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
            <circle cx={cx} cy="178" r="4" fill="#E3EAF6" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function BusScene({
  state,
  isPaused,
  activeFeedback,
  reducedMotion,
  dispatch,
}: {
  state: BusFacesState;
  isPaused: boolean;
  activeFeedback: boolean;
  reducedMotion: boolean;
  dispatch: (action: BusFacesInput) => void;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const { scale, viewportWidth } = useWorldMetrics(viewportRef);
  const visibleMaxWorldX = Math.min(WORLD_WIDTH, viewportWidth / scale);

  const busWidth = state.busWidth;
  const seatCenters = state.passengers.map((p) => seatWorldX(0, p.seatIndex));
  const wheelAngle = reducedMotion
    ? 0
    : -(((WORLD_WIDTH - state.busX) / 22) * (180 / Math.PI));
  const variant = (
    reducedMotion
      ? 0
      : Math.floor(Math.max(0, state.busElapsedMs) / VARIANT_CYCLE_MS) % 3
  ) as FaceVariant;

  const isBusPhase = state.phase === 'bus';
  const feedback = state.feedback && state.feedback.remainingMs > 0 ? state.feedback : null;
  const showToast =
    activeFeedback &&
    feedback !== null &&
    (feedback.kind === 'wrong' || feedback.kind === 'miss');
  const toastText =
    feedback?.kind === 'wrong'
      ? COPY.games.busFaces.wrongDistractor
      : state.mode === 'tutorial'
        ? COPY.common.tryAgainShort
        : COPY.common.missShort;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <CityBackdrop />

      <div
        ref={viewportRef}
        data-testid="bus-viewport"
        className="absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute bottom-0 left-0"
          style={{
            width: WORLD_WIDTH,
            height: 230,
            transform: `scale(${scale})`,
            transformOrigin: 'left bottom',
          }}
        >
          {/* Road lane */}
          <svg
            viewBox="0 0 1280 230"
            width={WORLD_WIDTH}
            height={230}
            className="pointer-events-none absolute bottom-0 left-0"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="0" y="197" width="1280" height="33" fill="#5D677C" />
            <rect x="0" y="197" width="1280" height="4" fill="#D5DCE8" />
            <line
              x1="0"
              y1="222"
              x2="1280"
              y2="222"
              stroke="#F1DE9A"
              strokeWidth="3"
              strokeDasharray="30 24"
              opacity="0.85"
            />
          </svg>

          {/* Moving bus */}
          <div
            className="absolute left-0"
            style={{
              bottom: 6,
              width: busWidth,
              height: 210,
              transform: `translate3d(${state.busX}px, 0, 0)`,
              willChange: 'transform',
            }}
          >
            <BusArt busWidth={busWidth} seatCenters={seatCenters} wheelAngle={wheelAngle} />

            {state.passengers.map((passenger) => {
              const relX = seatWorldX(0, passenger.seatIndex);
              const worldX = seatWorldX(state.busX, passenger.seatIndex);
              const isVisibleSeat = worldX >= 0 && worldX <= visibleMaxWorldX;
              const isSelectable = isBusPhase && !isPaused && !passenger.found && isVisibleSeat;
              const wrongActive =
                feedback?.kind === 'wrong' &&
                feedback.seatIndex === passenger.seatIndex;
              const correctActive =
                feedback?.kind === 'correct' &&
                feedback.seatIndex === passenger.seatIndex;

              return (
                <button
                  key={passenger.id}
                  type="button"
                  disabled={!isSelectable}
                  data-passenger-id={passenger.id}
                  data-seat={passenger.seatIndex}
                  data-face-id={passenger.faceId}
                  aria-label={COPY.games.busFaces.passengerAria(passenger.seatIndex)}
                  onClick={() => {
                    if (isSelectable) {
                      dispatch({ type: 'click-seat', seatIndex: passenger.seatIndex });
                    }
                  }}
                  className={cn(
                    'absolute z-10 flex min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center justify-center rounded-[22px] p-1 outline-none transition-[filter] duration-150 hover:brightness-105 focus-visible:ring-4 focus-visible:ring-[#FFE08A] disabled:cursor-default disabled:hover:brightness-100',
                    passenger.found && 'cursor-default hover:brightness-100',
                    wrongActive && 'ring-4 ring-[#E5484D]',
                    correctActive && !passenger.found && 'ring-4 ring-[#1BA94C]',
                  )}
                  style={{
                    left: relX - 88,
                    top: 29,
                    width: 176,
                    height: 112,
                  }}
                >
                  <span
                    className={cn(
                      'relative flex h-[82px] w-[82px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_4px_10px_rgba(20,45,90,0.25)]',
                      passenger.found && 'ring-2 ring-[#1BA94C]',
                    )}
                  >
                    <FaceAvatar faceId={passenger.faceId} variant={variant} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[2px] left-1/2 flex h-[20px] min-w-[20px] -translate-x-1/2 items-center justify-center rounded-full border border-white/80 bg-white px-1.5 text-[12px] font-extrabold leading-none text-[#24336B] shadow-sm"
                  >
                    {passenger.seatIndex}
                  </span>

                  {passenger.found ? (
                    <span
                      aria-hidden="true"
                      data-feedback="correct"
                      className="pointer-events-none absolute -end-1 -top-1 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#1BA94C] text-white shadow-lg"
                    >
                      <Check className="h-5 w-5" strokeWidth={3.5} />
                    </span>
                  ) : null}

                  {wrongActive ? (
                    <span
                      aria-hidden="true"
                      data-feedback="wrong"
                      className="pointer-events-none absolute -end-1 -top-1 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#E5484D] text-white shadow-lg"
                    >
                      <X className="h-5 w-5" strokeWidth={3.5} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {showToast ? (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-1/2 top-[18%] z-20 -translate-x-1/2 rounded-2xl border-2 border-white/80 bg-white/95 px-5 py-2.5 text-center text-base font-extrabold shadow-[0_12px_30px_rgba(20,45,90,0.28)]',
            feedback?.kind === 'wrong' ? 'text-[#B4232A]' : 'text-[#A35A00]',
          )}
        >
          {toastText}
        </div>
      ) : null}
    </div>
  );
}

export function FrequentPassengerStage({
  state,
  isPaused,
  activeFeedback,
  reducedMotion,
  dispatch,
}: GameStageProps<BusFacesState, BusFacesInput, BusFacesParams>) {
  // Keyboard seat selection during the bus phase only.
  useEffect(() => {
    if (state.phase !== 'bus' || isPaused) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const match = /^(?:Digit|Numpad)([1-8])$/.exec(event.code);
      if (!match) return;
      const seatIndex = Number(match[1]);
      if (!Number.isInteger(seatIndex) || seatIndex < 1) return;
      event.preventDefault();
      dispatch({ type: 'click-seat', seatIndex });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.phase, isPaused, dispatch]);

  if (state.phase === 'intro1' || state.phase === 'intro2') {
    return <TutorialIntroModal step={state.phase} dispatch={dispatch} />;
  }

  if (state.phase === 'remember') {
    return <RememberView state={state} dispatch={dispatch} />;
  }

  return (
    <BusScene
      state={state}
      isPaused={isPaused}
      activeFeedback={activeFeedback}
      reducedMotion={reducedMotion}
      dispatch={dispatch}
    />
  );
}
