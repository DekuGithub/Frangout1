import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Database,
  Loader2,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { fetchOperatorSnapshot } from '../lib/frangoutApi';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Language, OperatorSnapshot } from '../types/frangout';

interface EvaluatorDrawerProps {
  language: Language;
  isOffline: boolean;
  simulatedOffline: boolean;
  simulatedEmptyMatch: boolean;
  simulatedPaused: boolean;
  onToggleSimulatedOffline: () => void;
  onToggleSimulatedEmptyMatch: () => void;
  onToggleSimulatedPaused: () => void;
  onQuickFillLogin: () => void;
  onEnterLocalPreview: () => void;
}

type OperatorTableName = 'users' | 'rsvps' | 'feedback' | 'safety_reports';

export function EvaluatorDrawer({
  language,
  isOffline,
  simulatedOffline,
  simulatedEmptyMatch,
  simulatedPaused,
  onToggleSimulatedOffline,
  onToggleSimulatedEmptyMatch,
  onToggleSimulatedPaused,
  onQuickFillLogin,
  onEnterLocalPreview,
}: EvaluatorDrawerProps) {
  const t = TRANSLATIONS[language].evaluator;
  const globalT = TRANSLATIONS[language];

  const [open, setOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'controls' | 'operator'>(
    'controls'
  );

  const [snapshot, setSnapshot] = useState<OperatorSnapshot | null>(null);
  const [operatorLoading, setOperatorLoading] = useState(false);
  const [operatorError, setOperatorError] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] =
    useState<OperatorTableName>('users');

  const loadOperatorData = async () => {
    setOperatorLoading(true);
    setOperatorError(null);
    try {
      const data = await fetchOperatorSnapshot(isOffline);
      setSnapshot(data);
    } catch (err) {
      setOperatorError(
        err instanceof Error ? err.message : 'Unable to fetch operator tables.'
      );
    } finally {
      setOperatorLoading(false);
    }
  };

  useEffect(() => {
    if (open && drawerTab === 'operator') {
      loadOperatorData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, drawerTab]);

  const activeTableResult = snapshot ? snapshot[selectedTable] : null;

  return (
    <>
      <div className="bg-[#FDF2F5] dark:bg-[#190B11] border-t border-[#E5CED6] dark:border-rose-950/60">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="w-full h-[28px] px-4 flex items-center justify-between text-xs font-semibold text-[#8A2846] dark:text-rose-300 hover:bg-[#FCE4EC]/70 dark:hover:bg-rose-950/50 transition-colors"
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.drawerTitle}</span>
          </span>
          {open ? (
            <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label={t.drawerTitle}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] max-h-[80vh] bg-white dark:bg-slate-900 border-t border-x border-[#E5CED6] dark:border-rose-900/60 rounded-t-3xl flex flex-col overflow-hidden"
          >
            <div className="pt-2.5 pb-2 px-4 border-b border-[#E5CED6] dark:border-rose-900/50 shrink-0">
              <div className="w-10 h-1 bg-[#E2C6D0] dark:bg-rose-900 rounded-full mx-auto mb-2.5" />
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#1A1A1A] dark:text-white">
                  {t.drawerTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Evaluator Tools"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#6B5E62] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/50"
                >
                  <ChevronDown className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 mt-3 p-1 bg-[#FDF2F5] dark:bg-slate-950 border border-[#E2C6D0] dark:border-rose-900/60 rounded-full">
                <button
                  type="button"
                  onClick={() => setDrawerTab('controls')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                    drawerTab === 'controls'
                      ? 'chip-frangout-selected shadow-sm'
                      : 'text-[#6B5E62] dark:text-rose-200'
                  }`}
                >
                  {t.tabControls}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('operator')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
                    drawerTab === 'operator'
                      ? 'chip-frangout-selected shadow-sm'
                      : 'text-[#6B5E62] dark:text-rose-200'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.tabOperator}</span>
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-5">
              {drawerTab === 'controls' ? (
                <>
                  <div className="p-4 rounded-2xl bg-[#FDF2F5] dark:bg-slate-950 border border-[#E5CED6] dark:border-rose-900/60 space-y-2.5">
                    <div>
                      <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                        {t.quickFillTitle}
                      </h3>
                      <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                        {t.quickFillDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onQuickFillLogin();
                        setOpen(false);
                      }}
                      className="btn-frangout-primary w-full min-h-[44px] px-4 py-2 text-sm font-semibold tabular-nums"
                    >
                      {t.quickFillBtn}
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                      {t.simTitle}
                    </h3>

                    <div className="divide-y divide-[#E5CED6]/70 dark:divide-rose-900/50 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl bg-white dark:bg-slate-950">
                      <SwitchRow
                        label={t.simOffline}
                        checked={simulatedOffline}
                        onToggle={onToggleSimulatedOffline}
                      />
                      <SwitchRow
                        label={t.simEmptyMatch}
                        checked={simulatedEmptyMatch}
                        onToggle={onToggleSimulatedEmptyMatch}
                      />
                      <SwitchRow
                        label={t.simPaused}
                        checked={simulatedPaused}
                        onToggle={onToggleSimulatedPaused}
                      />
                    </div>
                  </div>

                  {!isSupabaseConfigured && (
                    <div className="p-4 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/30 border border-[#86EFAC] space-y-2.5">
                      <div>
                        <h3 className="text-sm font-semibold text-[#166534] dark:text-emerald-300">
                          {t.previewTitle}
                        </h3>
                        <p className="text-sm text-[#6B5E62] dark:text-rose-200/80 mt-0.5">
                          {t.previewDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onEnterLocalPreview();
                          setOpen(false);
                        }}
                        className="btn-frangout-primary w-full min-h-[44px] px-4 py-2 text-sm font-semibold"
                      >
                        {t.previewBtn}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
                      {snapshot
                        ? `${t.lastFetched}: ${snapshot.fetchedAt}`
                        : 'Supabase Live Query'}
                    </div>
                    <button
                      type="button"
                      onClick={loadOperatorData}
                      disabled={operatorLoading}
                      className="btn-frangout-primary min-h-[40px] px-4 py-1.5 text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {operatorLoading ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{t.operatorRefresh}</span>
                    </button>
                  </div>

                  {operatorLoading && !snapshot && (
                    <div className="py-8 flex items-center justify-center gap-2 text-base text-[#475569] dark:text-slate-300">
                      <Loader2
                        className="w-5 h-5 animate-spin"
                        aria-hidden="true"
                      />
                      <span>{globalT.loading}</span>
                    </div>
                  )}

                  {operatorError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
                    >
                      <AlertCircle
                        className="w-5 h-5 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{operatorError}</span>
                    </div>
                  )}

                  {snapshot && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedTable('rsvps')}
                        className="w-full p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/30 border border-[#86EFAC] dark:border-emerald-800/70 flex items-center justify-between gap-3 text-left hover:brightness-[0.99] transition-all"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#166534] dark:text-emerald-300">
                            {t.repeatAttendanceLabel}
                          </p>
                          <p className="text-xs text-[#166534]/80 dark:text-emerald-200/80 mt-0.5 font-mono">
                            second_meeting_confirmed = true
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-2xl font-bold text-[#166534] dark:text-emerald-200 tabular-nums leading-none">
                            {snapshot.rsvps.error
                              ? 'Err'
                              : snapshot.repeatConfirmedCount}
                          </p>
                          {!snapshot.rsvps.error && snapshot.rsvps.count > 0 && (
                            <p className="text-xs font-medium text-[#166534]/80 dark:text-emerald-300/80 tabular-nums mt-1">
                              {Math.round(
                                (snapshot.repeatConfirmedCount /
                                  snapshot.rsvps.count) *
                                  100
                              )}
                              % of {snapshot.rsvps.count} RSVPs
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="grid grid-cols-2 gap-2.5">
                        {(
                          [
                            {
                              id: 'users',
                              label: t.usersCount,
                              res: snapshot.users,
                            },
                            {
                              id: 'rsvps',
                              label: t.rsvpsCount,
                              res: snapshot.rsvps,
                            },
                            {
                              id: 'feedback',
                              label: t.feedbackCount,
                              res: snapshot.feedback,
                            },
                            {
                              id: 'safety_reports',
                              label: t.safetyCount,
                              res: snapshot.safety_reports,
                            },
                          ] as const
                        ).map((metric) => {
                          const active = selectedTable === metric.id;
                          return (
                            <button
                              key={metric.id}
                              type="button"
                              onClick={() => setSelectedTable(metric.id)}
                              className={`p-3 rounded-2xl border text-left transition-all ${
                                active
                                  ? 'chip-frangout-selected shadow-sm'
                                  : 'bg-[#FDF2F5] dark:bg-slate-950 border-[#E5CED6] dark:border-rose-900/60 text-[#1A1A1A] dark:text-rose-100'
                              }`}
                            >
                              <p
                                className={`text-xs font-medium ${
                                  active
                                    ? 'text-white/90'
                                    : 'text-[#6B5E62] dark:text-rose-200/80'
                                }`}
                              >
                                {metric.label}
                              </p>
                              <p className="text-xl font-bold tabular-nums mt-0.5">
                                {metric.res.error ? 'Err' : metric.res.count}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {activeTableResult?.error ? (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
                        >
                          <AlertCircle
                            className="w-5 h-5 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            {selectedTable}: {activeTableResult.error}
                          </span>
                        </div>
                      ) : activeTableResult &&
                        activeTableResult.rows.length === 0 ? (
                        <p className="text-sm text-[#6B5E62] dark:text-rose-200/80 py-4 text-center border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl">
                          {t.noRows}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {activeTableResult?.rows.map((row, idx) => (
                            <div
                              key={String(row.id ?? idx)}
                              className="p-3 rounded-2xl bg-[#FDF2F5] dark:bg-slate-950 border border-[#E5CED6] dark:border-rose-900/60 text-xs font-mono text-[#1A1A1A] dark:text-rose-100 overflow-x-auto"
                            >
                              <pre className="whitespace-pre-wrap break-words">
                                {JSON.stringify(row, null, 2)}
                              </pre>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SwitchRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="px-3.5 py-3 flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-[#1A1A1A] dark:text-rose-100">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'chip-frangout-selected'
            : 'bg-[#FCE4EC] border-[#E2C6D0] dark:bg-slate-800 dark:border-rose-900/60'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
            checked
              ? 'translate-x-6 bg-white'
              : 'translate-x-1 bg-white dark:bg-rose-200'
          }`}
        />
      </button>
    </div>
  );
}
