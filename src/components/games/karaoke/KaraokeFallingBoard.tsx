'use client';

/** 3 軌道下落區：手機與桌機共用，只差外層高度樣式。 */

import type { CSSProperties, MutableRefObject } from 'react';
import { KANJI_PATTERN, LANE_COUNT, LANE_KEYS } from './karaokeChart';
import type { FallingNote, HitGrade, NoteResult } from './karaokeTypes';

export function FallingBoard({
  chart,
  noteResults,
  stageRef,
  noteRefs,
  hitGrade,
  combo,
  lanePulse,
  onHitLane,
  className,
}: {
  chart: FallingNote[];
  noteResults: Record<string, NoteResult>;
  stageRef: MutableRefObject<HTMLDivElement | null>;
  noteRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  hitGrade: HitGrade | null;
  combo: number;
  lanePulse: { lane: number; id: number } | null;
  onHitLane: (lane: number) => void;
  className?: string;
}) {
  return <div className={`karaoke-falling ${className ?? ''}`}>
    <div
      className="karaoke-falling-notes"
      ref={stageRef}
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const lane = Math.floor(((event.clientX - rect.left) / Math.max(1, rect.width)) * LANE_COUNT);
        onHitLane(Math.min(LANE_COUNT - 1, Math.max(0, lane)));
      }}
    >
      {chart.map((note) => {
        const state = noteResults[note.id];
        const hasKanji = KANJI_PATTERN.test(note.jp);
        return <div
          key={note.id}
          ref={(element) => { noteRefs.current[note.id] = element; }}
          data-result={state ?? ''}
          className={`karaoke-falling-note lane-${note.lane} ${hasKanji ? '' : 'is-kana-only'} ${state ?? ''}`}
          style={{ '--lane': note.lane } as CSSProperties}
        >
          <b lang="ja" className="font-jp">{note.jp}</b>
          {hasKanji && <small lang="ja" className="font-jp">{note.kana}</small>}
        </div>;
      })}
      <span className="karaoke-falling-hitline" aria-hidden="true" />
      {hitGrade && hitGrade.tone !== 'miss' && <span
        key={`burst-${hitGrade.id}`}
        className={`karaoke-hit-burst ${hitGrade.tone}`}
        aria-hidden="true"
      />}
      {hitGrade && <span key={hitGrade.id} className={`karaoke-hit-grade ${hitGrade.tone}`}>{hitGrade.label}</span>}
      {combo >= 2 && <div key={`combo-${combo}`} className="karaoke-falling-combo"><b>{combo}</b><span>COMBO</span></div>}
    </div>
    <div className="karaoke-falling-buttons">
      {LANE_KEYS.map((key, lane) => <button
        key={`${key}-${lanePulse?.lane === lane ? lanePulse.id : 'idle'}`}
        type="button"
        className={`karaoke-lane-button touch-manipulation select-none ${lanePulse?.lane === lane ? 'is-pulse' : ''}`}
        onClick={() => onHitLane(lane)}
        aria-label={`第 ${lane + 1} 軌，按鍵 ${key}`}
      >
        <b>{key}</b>
        <span>{lane + 1}</span>
      </button>)}
    </div>
  </div>;
}
