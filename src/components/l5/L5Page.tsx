import type { ReactNode } from 'react';
import { DeskHeader } from './DeskHome';
import { MobHeader } from './MobHome';
import { MONO, S } from './kit';
import DeskRuntime from './DeskRuntime';
import MobRuntime from './MobRuntime';

/**
 * One page in both layouts. The desktop tree is drawn at 1440 and scaled to
 * the window; the phone tree is drawn at 390. CSS shows one of them.
 */
export default function L5Page({ desk, mob, crumb }: { desk: ReactNode; mob: ReactNode; crumb?: string }) {
  return (
    <>
      <div className="dk">
        <a className="skip" href="#main-d">
          Skip to content
        </a>
        <div
          data-cursor="1"
          aria-hidden="true"
          style={S(
            `position:fixed;left:0;top:0;z-index:60;pointer-events:none;opacity:0;transition:opacity .2s ease;background:#141414;color:#FAFAF8;padding:6px 10px;${MONO}font-size:11px`,
          )}
        >
          View
        </div>
        <div className="dk-in">
          <DeskHeader crumb={crumb} />
          <main id="main-d" className="page">
            {desk}
          </main>
        </div>
      </div>
      <div className="mb">
        <a className="skip" href="#main-m">
          Skip to content
        </a>
        <div className="mb-in">
          <MobHeader />
          <main id="main-m">{mob}</main>
        </div>
      </div>
      <DeskRuntime />
      <MobRuntime />
    </>
  );
}
