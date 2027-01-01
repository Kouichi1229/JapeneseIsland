"use client";

import Link from "next/link";
import VirtualJoystick from "@/components/ui/VirtualJoystick";
import type { Island } from "@/types";
import { useI18n } from "@/i18n";
import { TEMPLE_PILGRIMAGE_STEPS } from "@/data/culture/templePilgrimage";
import { templeCopy } from "@/data/culture/templeIslandCopy";
import { templeRitualCopy } from "@/data/culture/templeRitualCopy";
import { templeGoshuinCopy } from "@/data/culture/templeGoshuinCopy";
import { templeStepState } from "@/features/culture/temple/engine/templeWorshipMode";
import { playUiClick } from "@/utils/soundEffects";
import TempleJoyaScene from "./TempleJoyaScene";
import TempleHudSwitcher from "./panels/TempleHudSwitcher";
import TemplePilgrimagePanel from "./panels/TemplePilgrimagePanel";
import TempleStepPanel from "./panels/TempleStepPanel";
import TempleBellQuestPanel from "./panels/TempleBellQuestPanel";
import TempleGoshuinModal from "./panels/TempleGoshuinModal";
import TempleSignaturePanel from "./panels/TempleSignaturePanel";
import TempleSelector from "./panels/TempleSelector";
import { useTempleIslandController } from "./useTempleIslandController";

/**
 * 「🏯 古剎・除夜鐘島」獨立頁面（掛在既有 /island/temple-joya 動態路由下）。
 *
 * 3D 石板參道為走入式場景：Q 版角色可用虛擬搖桿／方向鍵自由移動，也可點右側
 * 五步動線快捷跳轉。右側面板只放古寺五步與 108 除夜鐘入口；頁面下方專注展示
 * 四大古剎圖鑑與五款原創御朱印，領印後同步寫進冒險者護照。
 */
export default function TempleIslandPage({ island }: { island: Island }) {
  const { locale } = useI18n();
  const copy = templeCopy(locale);
  const ritual = templeRitualCopy(locale);
  const goshuin = templeGoshuinCopy(locale);
  const {
    mobile, culture, userProgress, temple, virtualMoveRef, activeStep, sealTemple,
    sealTempleCollected, modalOpen, collectedIds,
    handleReachStep, handleArriveStep, handleOpenBell, handleSelectStep, handleSelectTemple,
    handleOpenSignature, handleSignatureGoSteps,
  } = useTempleIslandController();

  return <main className="island-page shrine-island-page temple-joya-page">
    <Link href="/" className="back-link">← {copy.backLink}</Link>

    <header className="island-heading shrine-island-heading">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      <div className="shrine-quick-actions">
        <TempleHudSwitcher
          selectedId={temple.selectedTempleId}
          collectedIds={collectedIds}
          onSelect={handleSelectTemple}
        />
        <button type="button" className="preview-shop-button" onClick={handleOpenBell}>
          <span aria-hidden="true">🔔</span> {copy.bellEntry}
        </button>
        <button type="button" className="preview-shop-button" onClick={() => { playUiClick(); temple.claimGoshuin(); }}>
          <span aria-hidden="true">🖌</span> {goshuin.sealTitle}・<span lang="ja" className="font-jp">{temple.selectedTemple.nameJa}</span>
        </button>
      </div>
    </header>

    <div className="shrine-stage">
      <TempleJoyaScene
        mobile={mobile}
        active={!modalOpen}
        appearance={userProgress.progress.appearance}
        completedSteps={temple.completedSteps}
        teleport={temple.teleport}
        gestureStep={activeStep.id}
        onReachStep={handleReachStep}
        onArriveStep={handleArriveStep}
        onSelectStep={handleSelectStep}
        virtualMoveRef={virtualMoveRef}
        strikeToken={temple.bellState.strikeToken}
        gesture={temple.gesture}
        gestureFocus={temple.gestureFocus}
        templeName={temple.selectedTemple.nameJa}
        templeId={temple.selectedTempleId}
      />

      {/* 禮儀動作特寫：步驟彈窗暫時收合，畫面角落只留這行小提示。 */}
      {temple.gestureFocus && <p className="temple-gesture-hint" role="status">
        <span aria-hidden="true">🙇</span> {ritual.gestureFocusHint}
      </p>}

      <div className="shrine-mobile-hud" aria-label={ritual.panelTitle}>
        <div className="shrine-hud-stack">
          <div className="shrine-hud-row">
            <span className="shrine-hud-pill is-accent">
              {ritual.stepTitle}・{temple.completedSteps.length} / {TEMPLE_PILGRIMAGE_STEPS.length}
            </span>
            <TempleHudSwitcher
              selectedId={temple.selectedTempleId}
              collectedIds={collectedIds}
              onSelect={handleSelectTemple}
            />
            <span className="shrine-hud-pill" lang="ja">{activeStep.nameJa}</span>
            <button type="button" className="shrine-hud-pill is-temple" onClick={handleOpenBell}>
              <span aria-hidden="true">🔔</span> 108
            </button>
          </div>
          <div className="shrine-hud-stations" role="group" aria-label={ritual.panelTitle}>
            {TEMPLE_PILGRIMAGE_STEPS.map((step) => {
              const state = templeStepState(step.id, temple.completedSteps);
              const current = step.id === temple.currentStep && state !== "done";
              return <button
                key={step.id}
                type="button"
                className={`shrine-hud-station ${state === "done" ? "is-done" : ""} ${current ? "is-current" : ""} ${state === "locked" ? "is-locked" : ""}`}
                aria-current={current ? "step" : undefined}
                aria-disabled={state === "locked" ? true : undefined}
                onClick={() => handleSelectStep(step.id)}
              >
                <small lang="ja" className="font-jp">{step.nameJa}</small>
              </button>;
            })}
          </div>
        </div>
      </div>

      {mobile && !modalOpen && !temple.gestureFocus && <VirtualJoystick
        className="shrine-joystick"
        label={copy.sceneHint}
        onChange={(vector) => { virtualMoveRef.current = vector; }}
      />}

      <div className="shrine-side">
        <TemplePilgrimagePanel
          currentStep={temple.currentStep}
          completedSteps={temple.completedSteps}
          goshuinOwned={temple.goshuinOwned}
          templeId={temple.selectedTempleId}
          signatureDone={temple.signature.complete}
          onSelectStep={handleSelectStep}
          onOpenGoshuin={temple.claimGoshuin}
          onOpenBell={handleOpenBell}
          onOpenSignature={handleOpenSignature}
        />
      </div>
    </div>

    <TempleSelector
      selectedId={temple.selectedTempleId}
      collectedIds={collectedIds}
      onSelect={handleSelectTemple}
      onPreview={temple.openSealPreview}
    />

    {temple.stepOpen && !temple.gestureFocus && <TempleStepPanel
      step={activeStep}
      isLastStep={activeStep.order === TEMPLE_PILGRIMAGE_STEPS.length}
      gesturePlaying={temple.gesturePlaying}
      advanceable={temple.stepAdvanceable}
      goshuinOwned={temple.goshuinOwned}
      templeName={temple.selectedTemple.nameJa}
      onGesture={temple.performGesture}
      onNext={temple.nextStep}
      onOpenBell={temple.openBell}
      onClaimGoshuin={temple.claimGoshuin}
      onClose={temple.closeStep}
    />}

    {temple.signature.open && <TempleSignaturePanel
      templeId={temple.selectedTempleId}
      templeName={temple.selectedTemple.nameJa}
      state={temple.signature.state}
      goshuinOwned={temple.goshuinOwned}
      onPickSpring={temple.signature.pickSpring}
      onCrawlPillar={temple.signature.crawlPillar}
      onPrayBuddha={temple.signature.prayBuddha}
      onClaimGoshuin={temple.claimGoshuin}
      onGoSteps={handleSignatureGoSteps}
      onClose={temple.signature.closeSignature}
    />}

    {temple.bellOpen && <TempleBellQuestPanel
      state={temple.bellState}
      joyaOwned={temple.joyaOwned}
      joyaClaimable={temple.joyaClaimable}
      onAnswer={temple.answerBell}
      onAdvance={temple.advanceBell}
      onFinalStrike={temple.finalStrike}
      onHandStrike={temple.handStrike}
      onModeChange={temple.changeBellMode}
      onReplay={temple.replayBellQuiz}
      onClaimJoyaSeal={temple.claimJoyaSeal}
      onClose={temple.closeBell}
    />}

    {sealTemple && <TempleGoshuinModal
      temple={sealTemple}
      collected={sealTempleCollected}
      collectedAtISO={culture.collectedGoshuin.find((record) => record.shrineId === sealTemple.id)?.collectedAtISO}
      justClaimed={temple.sealJustClaimed}
      onClose={temple.closeSeal}
    />}
  </main>;
}
