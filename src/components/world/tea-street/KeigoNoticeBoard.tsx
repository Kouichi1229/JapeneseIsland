'use client';

import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_FRIEND_ENDING } from '../../../data/keigo';
import { KEIGO_UI } from '../../../data/keigo/ui';
import KeigoFriendAvatar from './KeigoFriendAvatar';

/**
 * 第五幕完結公告：暖米色和紙＋雙線深焦茶木框的毛筆告示牌，
 * 三行日文公告用明朝體寬字距排版，右下角蓋朱紅「見習修了」方印；
 * 下方接同行朋友的頭像、結尾台詞與可重播的語音按鈕。
 */
export default function KeigoNoticeBoard({
  lines,
  english,
  onReplayVoice,
  onClaimCertificate,
}: {
  lines: string[];
  english: boolean;
  onReplayVoice: () => void;
  onClaimCertificate: () => void;
}) {
  return <>
    <div className="keigo-washi-board">
      <div className="keigo-washi-frame">
        <p className="keigo-washi-eyebrow">
          <GameIcon name="scroll" size={12} /> {english ? 'Notice stamped on the board' : KEIGO_UI.stampedNotice}
        </p>
        <div className="keigo-washi-lines">
          {lines.map((line, index) => <p key={`notice-${index}`} lang="ja">{line}</p>)}
        </div>
        <span className="keigo-washi-seal" aria-hidden="true">
          {KEIGO_UI.sealLines.map((line) => <span key={line}>{line}</span>)}
        </span>
      </div>
    </div>

    <div className="keigo-friend-ending">
      <KeigoFriendAvatar label={english ? 'Travelling companion avatar' : KEIGO_UI.friendAvatarLabel} />
      <div className="keigo-friend-ending-body">
        <p className="keigo-frost-name">{english ? 'Friend' : KEIGO_UI.friendName}</p>
        <p className="keigo-frost-line" lang="ja">{KEIGO_FRIEND_ENDING.lineJa}</p>
        <p className="keigo-frost-trans">{english ? KEIGO_FRIEND_ENDING.lineEn : KEIGO_FRIEND_ENDING.lineZh}</p>
      </div>
    </div>

    <div className="keigo-friend-ending-actions">
      <button type="button" className="keigo-frost-replay" onClick={onReplayVoice}>
        <GameIcon name="sound" size={13} /> {english ? 'Replay friend voice' : KEIGO_UI.replayFriendVoice}
      </button>
      <button type="button" className="keigo-frost-primary" onClick={onClaimCertificate}>
        <GameIcon name="sparkle" size={14} /> {english ? 'Collect your certificate and return to the main island' : KEIGO_UI.claimCertificate}
      </button>
    </div>
  </>;
}
