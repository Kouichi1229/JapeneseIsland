'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createDefaultSave } from '../../../utils/vocabRpg/progressMigration';
import { readVocabRpgSave, writeVocabRpgSave } from '../../../utils/vocabRpg/storage';
import { VOCAB_RPG_UPDATED_EVENT } from '../../../utils/vocabRpg/saveCodeAdapter';
import { applyEquip, applyItemPurchase, consumeItem } from '../../../utils/vocabRpg/equipment';
import { applyStageClear } from '../../../utils/vocabRpg/stageFlow';
import type { VocabRpgSaveData } from '../../../utils/vocabRpg/types';

/**
 * 單字冒險島存檔 Hook（只透過 storage 模組讀寫 `jli_vocab_rpg_v1`）。
 * SSR 首次渲染使用記憶體預設值，mount 後才載入瀏覽器存檔，避免 hydration 不一致。
 */
export function useVocabRpgSave() {
  const [save, setSave] = useState<VocabRpgSaveData>(createDefaultSave);
  const [loaded, setLoaded] = useState(false);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    setSave(readVocabRpgSave());
    setLoaded(true);
  }, []);

  useEffect(() => {
    const sync = () => {
      const stored = readVocabRpgSave();
      saveRef.current = stored;
      setSave(stored);
    };
    window.addEventListener(VOCAB_RPG_UPDATED_EVENT, sync);
    return () => window.removeEventListener(VOCAB_RPG_UPDATED_EVENT, sync);
  }, []);

  const commit = useCallback((next: VocabRpgSaveData) => {
    saveRef.current = next;
    setSave(next);
    writeVocabRpgSave(next);
    return next;
  }, []);

  const update = useCallback((mutate: (current: VocabRpgSaveData) => VocabRpgSaveData) => (
    commit(mutate(saveRef.current))
  ), [commit]);

  const recordStageClear = useCallback((stageId: string, stars: number) => (
    update((current) => applyStageClear(current, stageId, stars))
  ), [update]);

  const buyItem = useCallback((itemId: string) => update((current) => applyItemPurchase(current, itemId)), [update]);
  const equipItem = useCallback((itemId: string) => update((current) => applyEquip(current, itemId)), [update]);
  const useConsumable = useCallback((itemId: string) => update((current) => consumeItem(current, itemId)), [update]);

  return { save, loaded, update, commit, recordStageClear, buyItem, equipItem, useConsumable };
}
