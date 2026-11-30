'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import {
  ActionRow,
  PanelCard,
  PrimaryButton,
  SecondaryButton,
  SplitPanels,
  inputClass,
} from '@/components/ToolUI';
import { siteConfig } from '@/config/site';

type Phase = 'focus' | 'shortBreak' | 'longBreak';

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Audio playback optional
  }
}

export default function PomodoroTimerTool() {
  const [focusMins, setFocusMins] = useState(25);
  const [shortBreakMins, setShortBreakMins] = useState(5);
  const [longBreakMins, setLongBreakMins] = useState(15);
  const [phase, setPhase] = useState<Phase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskLabel, setTaskLabel] = useState('');
  const [completedSessions, setCompletedSessions] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const getDurationForPhase = useCallback(
    (p: Phase) => {
      if (p === 'focus') return Math.max(1, focusMins) * 60;
      if (p === 'shortBreak') return Math.max(1, shortBreakMins) * 60;
      return Math.max(1, longBreakMins) * 60;
    },
    [focusMins, shortBreakMins, longBreakMins]
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (soundEnabled) playGentleChime();
          setRunning(false);
          if (phase === 'focus') {
            const nextCount = completedSessions + 1;
            setCompletedSessions(nextCount);
            const nextPhase: Phase = nextCount % 4 === 0 ? 'longBreak' : 'shortBreak';
            setPhase(nextPhase);
            return getDurationForPhase(nextPhase);
          } else {
            setPhase('focus');
            return getDurationForPhase('focus');
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, completedSessions, soundEnabled, getDurationForPhase]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  useEffect(() => {
    if (running) {
      const phaseLabel = phase === 'focus' ? 'Focus' : 'Break';
      const suffix = taskLabel.trim() ? ` · ${taskLabel.trim()}` : '';
      document.title = `${mins}:${secs} — ${phaseLabel}${suffix}`;
    } else {
      document.title = siteConfig.name;
    }
    return () => {
      document.title = siteConfig.name;
    };
  }, [running, mins, secs, phase, taskLabel]);

  const switchPhase = (next: Phase) => {
    setRunning(false);
    setPhase(next);
    setSecondsLeft(getDurationForPhase(next));
  };

  const resetCurrent = () => {
    setRunning(false);
    setSecondsLeft(getDurationForPhase(phase));
  };

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Timer">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Timer phase">
            {(
              [
                { id: 'focus', label: 'Focus' },
                { id: 'shortBreak', label: 'Short break' },
                { id: 'longBreak', label: 'Long break' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchPhase(item.id)}
                aria-pressed={phase === item.id}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  phase === item.id
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="my-6 rounded-xl border border-slate-200 bg-slate-50 py-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {taskLabel.trim() || (phase === 'focus' ? 'Focus interval' : 'Rest interval')}
            </div>
            <div className="mt-2 font-mono text-5xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
              {mins}:{secs}
            </div>
            <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Completed focus sessions: {completedSessions}
            </div>
          </div>

          <ActionRow className="border-t-0 pt-0">
            <PrimaryButton onClick={() => setRunning((r) => !r)}>
              {running ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Start</span>
                </>
              )}
            </PrimaryButton>
            <SecondaryButton onClick={resetCurrent}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </SecondaryButton>
            <SecondaryButton
              onClick={() =>
                switchPhase(phase === 'focus' ? 'shortBreak' : 'focus')
              }
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              <span>Next phase</span>
            </SecondaryButton>
          </ActionRow>
        </PanelCard>

        <PanelCard title="Task & interval settings">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="pomo-task"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Current task label
              </label>
              <input
                id="pomo-task"
                type="text"
                value={taskLabel}
                onChange={(e) => setTaskLabel(e.target.value)}
                placeholder="e.g., Reconcile Q3 expense spreadsheet"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="pomo-focus"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Focus (min)
                </label>
                <input
                  id="pomo-focus"
                  type="number"
                  min="1"
                  max="120"
                  value={focusMins}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 1);
                    setFocusMins(v);
                    if (phase === 'focus' && !running) setSecondsLeft(v * 60);
                  }}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label
                  htmlFor="pomo-short"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Short break
                </label>
                <input
                  id="pomo-short"
                  type="number"
                  min="1"
                  max="60"
                  value={shortBreakMins}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 1);
                    setShortBreakMins(v);
                    if (phase === 'shortBreak' && !running) setSecondsLeft(v * 60);
                  }}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label
                  htmlFor="pomo-long"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Long break
                </label>
                <input
                  id="pomo-long"
                  type="number"
                  min="1"
                  max="60"
                  value={longBreakMins}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 1);
                    setLongBreakMins(v);
                    if (phase === 'longBreak' && !running) setSecondsLeft(v * 60);
                  }}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div className="pt-2">
              <SecondaryButton onClick={() => setSoundEnabled((s) => !s)}>
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Completion chime on' : 'Completion chime muted'}</span>
              </SecondaryButton>
            </div>
          </div>
        </PanelCard>
      </SplitPanels>
    </div>
  );
}
