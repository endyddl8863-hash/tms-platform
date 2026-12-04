"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import type { InsurerIncentive, MpMember } from "@/lib/ai-branch-manager/entities";
import {
  createInsurerIncentive,
  createMpMember,
  getInsurerIncentives,
  getMPMembers,
  updateInsurerIncentiveAmounts,
  upsertApcProgress,
  upsertMdrtProgress,
  upsertMpIncentiveProgress,
  upsertMpPerformance,
} from "@/lib/ai-branch-manager/repository";
import { SectionCard } from "@/components/ai-branch-manager/section-card";

type TabId =
  | "mp"
  | "performance"
  | "incentive"
  | "incentiveProgress"
  | "mdrt"
  | "apc";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "mp", label: "MP 등록" },
  { id: "performance", label: "월 실적/목표" },
  { id: "incentive", label: "시책 등록" },
  { id: "incentiveProgress", label: "시책 실적" },
  { id: "mdrt", label: "MDRT" },
  { id: "apc", label: "APC Period" },
];

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-medium text-ink-muted">
      <span className="mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand/40";

export function DataAdminPanel() {
  const configured = hasSupabasePublicEnv();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabId>("mp");
  const [members, setMembers] = useState<MpMember[]>([]);
  const [incentives, setIncentives] = useState<InsurerIncentive[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const now = new Date();
  const [mpForm, setMpForm] = useState({
    name: "",
    teamName: "강남1팀",
    branchName: "태인지점",
    annualMdrtTarget: "100000000",
    apcAnnualTarget: "20400000",
  });
  const [perfForm, setPerfForm] = useState({
    mpId: "",
    year: String(now.getFullYear()),
    month: String(now.getMonth() + 1),
    totalPerformance: "",
    monthlyTarget: "",
    activityCount: "0",
  });
  const [incentiveForm, setIncentiveForm] = useState({
    insurerName: "",
    campaignName: "",
    startDate: "",
    endDate: "",
    targetAmount: "",
    currentAmount: "0",
    estimatedBonus: "0",
    nextTierThreshold: "",
    nextTierBonus: "",
    priority: "medium",
  });
  const [incentiveAmountForm, setIncentiveAmountForm] = useState({
    incentiveId: "",
    currentAmount: "",
    targetAmount: "",
    nextTierThreshold: "",
    nextTierBonus: "",
  });
  const [mpIncentiveForm, setMpIncentiveForm] = useState({
    mpId: "",
    incentiveId: "",
    currentAmount: "",
    targetAmount: "",
  });
  const [mdrtForm, setMdrtForm] = useState({
    mpId: "",
    year: String(now.getFullYear()),
    targetAmount: "",
    currentAmount: "",
    status: "attention",
  });
  const [apcForm, setApcForm] = useState({
    mpId: "",
    year: String(now.getFullYear()),
    period: "4",
    periodStart: "",
    periodEnd: "",
    currentAmount: "",
    targetAmount: "3400000",
  });

  function refreshLists() {
    if (!configured) return;
    startTransition(async () => {
      try {
        const client = createClient();
        const [nextMembers, nextIncentives] = await Promise.all([
          getMPMembers(client),
          getInsurerIncentives(client),
        ]);
        setMembers(nextMembers);
        setIncentives(nextIncentives);
        setPerfForm((prev) => ({
          ...prev,
          mpId: prev.mpId || nextMembers[0]?.id || "",
        }));
        setMpIncentiveForm((prev) => ({
          ...prev,
          mpId: prev.mpId || nextMembers[0]?.id || "",
          incentiveId: prev.incentiveId || nextIncentives[0]?.id || "",
        }));
        setIncentiveAmountForm((prev) => ({
          ...prev,
          incentiveId: prev.incentiveId || nextIncentives[0]?.id || "",
        }));
        setMdrtForm((prev) => ({
          ...prev,
          mpId: prev.mpId || nextMembers[0]?.id || "",
        }));
        setApcForm((prev) => ({
          ...prev,
          mpId: prev.mpId || nextMembers[0]?.id || "",
        }));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "관리 데이터를 불러오지 못했습니다.",
        );
      }
    });
  }

  function toggleOpen() {
    setOpen((value) => {
      const next = !value;
      if (next && configured) refreshLists();
      return next;
    });
  }

  function runSave(task: () => Promise<void>) {
    setMessage(null);
    setError(null);
    startTransition(async () => {
      try {
        await task();
        setMessage("저장되었습니다. 화면을 새로고침하면 대시보드에 반영됩니다.");
        refreshLists();
      } catch (err) {
        setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
      }
    });
  }

  if (!configured) {
    return (
      <SectionCard eyebrow="Admin" title="데이터 관리 / 실적 입력">
        <p className="text-sm text-ink-muted">
          Supabase 환경 변수가 없어 실적 입력을 사용할 수 없습니다. MOCK DATA로
          대시보드가 표시됩니다.
        </p>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      eyebrow="Admin"
      title="데이터 관리 / 실적 입력"
      action={
        <button
          type="button"
          onClick={toggleOpen}
          className="rounded-full border border-line bg-canvas px-3 py-1.5 text-[11px] font-semibold text-ink hover:border-brand/30"
        >
          {open ? "닫기" : "열기"}
        </button>
      }
    >
      <p className="text-sm leading-6 text-ink-muted">
        실적·목표·시책 금액은 DB에만 저장합니다. AI는 이 숫자를 분석해 행동/멘트만
        제안합니다. 마이그레이션 SQL을 Supabase에 실행한 뒤 사용하세요.
      </p>

      {open ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={[
                  "rounded-full px-3 py-1.5 text-[11px] font-semibold",
                  tab === item.id
                    ? "bg-brand text-white"
                    : "border border-line bg-canvas text-ink-muted",
                ].join(" ")}
              >
                {item.label}
              </button>
            ))}
          </div>

          {message ? (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          {tab === "mp" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="이름">
                <input
                  className={inputClass}
                  value={mpForm.name}
                  onChange={(e) =>
                    setMpForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </Field>
              <Field label="팀명">
                <input
                  className={inputClass}
                  value={mpForm.teamName}
                  onChange={(e) =>
                    setMpForm((prev) => ({ ...prev, teamName: e.target.value }))
                  }
                />
              </Field>
              <Field label="지점명">
                <input
                  className={inputClass}
                  value={mpForm.branchName}
                  onChange={(e) =>
                    setMpForm((prev) => ({
                      ...prev,
                      branchName: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="연간 MDRT 목표 (원)">
                <input
                  className={inputClass}
                  value={mpForm.annualMdrtTarget}
                  onChange={(e) =>
                    setMpForm((prev) => ({
                      ...prev,
                      annualMdrtTarget: e.target.value,
                    }))
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending || !mpForm.name.trim()}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await createMpMember(client, {
                        name: mpForm.name.trim(),
                        teamName: mpForm.teamName.trim(),
                        branchName: mpForm.branchName.trim(),
                        annualMdrtTarget: Number(mpForm.annualMdrtTarget) || 0,
                        apcAnnualTarget: Number(mpForm.apcAnnualTarget) || 0,
                      });
                      setMpForm((prev) => ({ ...prev, name: "" }));
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  MP 등록
                </button>
              </div>
            </div>
          ) : null}

          {tab === "performance" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="MP">
                <select
                  className={inputClass}
                  value={perfForm.mpId}
                  onChange={(e) =>
                    setPerfForm((prev) => ({ ...prev, mpId: e.target.value }))
                  }
                >
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} · {member.teamName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="연/월">
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={perfForm.year}
                    onChange={(e) =>
                      setPerfForm((prev) => ({ ...prev, year: e.target.value }))
                    }
                  />
                  <input
                    className={inputClass}
                    value={perfForm.month}
                    onChange={(e) =>
                      setPerfForm((prev) => ({
                        ...prev,
                        month: e.target.value,
                      }))
                    }
                  />
                </div>
              </Field>
              <Field label="월 실적 (원)">
                <input
                  className={inputClass}
                  value={perfForm.totalPerformance}
                  onChange={(e) =>
                    setPerfForm((prev) => ({
                      ...prev,
                      totalPerformance: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="월 목표 (원)">
                <input
                  className={inputClass}
                  value={perfForm.monthlyTarget}
                  onChange={(e) =>
                    setPerfForm((prev) => ({
                      ...prev,
                      monthlyTarget: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="활동량">
                <input
                  className={inputClass}
                  value={perfForm.activityCount}
                  onChange={(e) =>
                    setPerfForm((prev) => ({
                      ...prev,
                      activityCount: e.target.value,
                    }))
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending || !perfForm.mpId}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await upsertMpPerformance(client, {
                        mpId: perfForm.mpId,
                        year: Number(perfForm.year),
                        month: Number(perfForm.month),
                        totalPerformance: Number(perfForm.totalPerformance) || 0,
                        monthlyTarget: Number(perfForm.monthlyTarget) || 0,
                        activityCount: Number(perfForm.activityCount) || 0,
                      });
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  월 실적/목표 저장
                </button>
              </div>
            </div>
          ) : null}

          {tab === "incentive" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="보험사명">
                <input
                  className={inputClass}
                  value={incentiveForm.insurerName}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      insurerName: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="시책명">
                <input
                  className={inputClass}
                  value={incentiveForm.campaignName}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      campaignName: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="시작일">
                <input
                  type="date"
                  className={inputClass}
                  value={incentiveForm.startDate}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="종료일">
                <input
                  type="date"
                  className={inputClass}
                  value={incentiveForm.endDate}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="목표 금액">
                <input
                  className={inputClass}
                  value={incentiveForm.targetAmount}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      targetAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="현재 실적">
                <input
                  className={inputClass}
                  value={incentiveForm.currentAmount}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      currentAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="예상 추가수익">
                <input
                  className={inputClass}
                  value={incentiveForm.estimatedBonus}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      estimatedBonus: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="다음 구간 기준">
                <input
                  className={inputClass}
                  value={incentiveForm.nextTierThreshold}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      nextTierThreshold: e.target.value,
                    }))
                  }
                  placeholder="비우면 목표 금액 사용"
                />
              </Field>
              <Field label="다음 구간 추가 보상">
                <input
                  className={inputClass}
                  value={incentiveForm.nextTierBonus}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      nextTierBonus: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="우선순위">
                <select
                  className={inputClass}
                  value={incentiveForm.priority}
                  onChange={(e) =>
                    setIncentiveForm((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                >
                  <option value="high">high</option>
                  <option value="medium">medium</option>
                  <option value="low">low</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await createInsurerIncentive(client, {
                        insurerName: incentiveForm.insurerName,
                        campaignName: incentiveForm.campaignName,
                        startDate: incentiveForm.startDate,
                        endDate: incentiveForm.endDate,
                        targetAmount: Number(incentiveForm.targetAmount) || 0,
                        currentAmount: Number(incentiveForm.currentAmount) || 0,
                        estimatedBonus: Number(incentiveForm.estimatedBonus) || 0,
                        nextTierThreshold: incentiveForm.nextTierThreshold
                          ? Number(incentiveForm.nextTierThreshold)
                          : Number(incentiveForm.targetAmount) || 0,
                        nextTierBonus: incentiveForm.nextTierBonus
                          ? Number(incentiveForm.nextTierBonus)
                          : Number(incentiveForm.estimatedBonus) || 0,
                        priority: incentiveForm.priority as
                          | "high"
                          | "medium"
                          | "low",
                      });
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  시책 등록
                </button>
              </div>

              <div className="sm:col-span-2 mt-2 border-t border-line pt-4">
                <p className="mb-3 text-xs font-semibold text-ink">
                  기존 시책 실적 수정
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="시책">
                    <select
                      className={inputClass}
                      value={incentiveAmountForm.incentiveId}
                      onChange={(e) =>
                        setIncentiveAmountForm((prev) => ({
                          ...prev,
                          incentiveId: e.target.value,
                        }))
                      }
                    >
                      {incentives.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.insurerName} · {item.campaignName}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="현재 실적">
                    <input
                      className={inputClass}
                      value={incentiveAmountForm.currentAmount}
                      onChange={(e) =>
                        setIncentiveAmountForm((prev) => ({
                          ...prev,
                          currentAmount: e.target.value,
                        }))
                      }
                    />
                  </Field>
                  <Field label="목표 (선택)">
                    <input
                      className={inputClass}
                      value={incentiveAmountForm.targetAmount}
                      onChange={(e) =>
                        setIncentiveAmountForm((prev) => ({
                          ...prev,
                          targetAmount: e.target.value,
                        }))
                      }
                    />
                  </Field>
                  <Field label="다음 구간 기준">
                    <input
                      className={inputClass}
                      value={incentiveAmountForm.nextTierThreshold}
                      onChange={(e) =>
                        setIncentiveAmountForm((prev) => ({
                          ...prev,
                          nextTierThreshold: e.target.value,
                        }))
                      }
                    />
                  </Field>
                  <Field label="다음 구간 보상">
                    <input
                      className={inputClass}
                      value={incentiveAmountForm.nextTierBonus}
                      onChange={(e) =>
                        setIncentiveAmountForm((prev) => ({
                          ...prev,
                          nextTierBonus: e.target.value,
                        }))
                      }
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  disabled={pending || !incentiveAmountForm.incentiveId}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await updateInsurerIncentiveAmounts(
                        client,
                        incentiveAmountForm.incentiveId,
                        Number(incentiveAmountForm.currentAmount) || 0,
                        incentiveAmountForm.targetAmount
                          ? Number(incentiveAmountForm.targetAmount)
                          : undefined,
                        incentiveAmountForm.nextTierThreshold
                          ? Number(incentiveAmountForm.nextTierThreshold)
                          : undefined,
                        incentiveAmountForm.nextTierBonus
                          ? Number(incentiveAmountForm.nextTierBonus)
                          : undefined,
                      );
                    })
                  }
                  className="mt-3 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  시책 실적 저장
                </button>
              </div>
            </div>
          ) : null}

          {tab === "incentiveProgress" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="MP">
                <select
                  className={inputClass}
                  value={mpIncentiveForm.mpId}
                  onChange={(e) =>
                    setMpIncentiveForm((prev) => ({
                      ...prev,
                      mpId: e.target.value,
                    }))
                  }
                >
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="시책">
                <select
                  className={inputClass}
                  value={mpIncentiveForm.incentiveId}
                  onChange={(e) =>
                    setMpIncentiveForm((prev) => ({
                      ...prev,
                      incentiveId: e.target.value,
                    }))
                  }
                >
                  {incentives.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.insurerName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="현재 실적">
                <input
                  className={inputClass}
                  value={mpIncentiveForm.currentAmount}
                  onChange={(e) =>
                    setMpIncentiveForm((prev) => ({
                      ...prev,
                      currentAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="목표">
                <input
                  className={inputClass}
                  value={mpIncentiveForm.targetAmount}
                  onChange={(e) =>
                    setMpIncentiveForm((prev) => ({
                      ...prev,
                      targetAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await upsertMpIncentiveProgress(client, {
                        mpId: mpIncentiveForm.mpId,
                        incentiveId: mpIncentiveForm.incentiveId,
                        currentAmount:
                          Number(mpIncentiveForm.currentAmount) || 0,
                        targetAmount: Number(mpIncentiveForm.targetAmount) || 0,
                      });
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  MP 시책 실적 저장
                </button>
              </div>
            </div>
          ) : null}

          {tab === "mdrt" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="MP">
                <select
                  className={inputClass}
                  value={mdrtForm.mpId}
                  onChange={(e) =>
                    setMdrtForm((prev) => ({ ...prev, mpId: e.target.value }))
                  }
                >
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="연도">
                <input
                  className={inputClass}
                  value={mdrtForm.year}
                  onChange={(e) =>
                    setMdrtForm((prev) => ({ ...prev, year: e.target.value }))
                  }
                />
              </Field>
              <Field label="연간 목표">
                <input
                  className={inputClass}
                  value={mdrtForm.targetAmount}
                  onChange={(e) =>
                    setMdrtForm((prev) => ({
                      ...prev,
                      targetAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="현재 누적">
                <input
                  className={inputClass}
                  value={mdrtForm.currentAmount}
                  onChange={(e) =>
                    setMdrtForm((prev) => ({
                      ...prev,
                      currentAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="상태">
                <select
                  className={inputClass}
                  value={mdrtForm.status}
                  onChange={(e) =>
                    setMdrtForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="on_track">on_track</option>
                  <option value="attention">attention</option>
                  <option value="risk">risk</option>
                  <option value="achieved">achieved</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await upsertMdrtProgress(client, {
                        mpId: mdrtForm.mpId,
                        year: Number(mdrtForm.year),
                        targetAmount: Number(mdrtForm.targetAmount) || 0,
                        currentAmount: Number(mdrtForm.currentAmount) || 0,
                        status: mdrtForm.status as
                          | "on_track"
                          | "attention"
                          | "risk"
                          | "achieved",
                      });
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  MDRT 저장
                </button>
              </div>
            </div>
          ) : null}

          {tab === "apc" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="MP">
                <select
                  className={inputClass}
                  value={apcForm.mpId}
                  onChange={(e) =>
                    setApcForm((prev) => ({ ...prev, mpId: e.target.value }))
                  }
                >
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Period (1-6)">
                <input
                  className={inputClass}
                  value={apcForm.period}
                  onChange={(e) =>
                    setApcForm((prev) => ({ ...prev, period: e.target.value }))
                  }
                />
              </Field>
              <Field label="Period 시작일">
                <input
                  type="date"
                  className={inputClass}
                  value={apcForm.periodStart}
                  onChange={(e) =>
                    setApcForm((prev) => ({
                      ...prev,
                      periodStart: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Period 종료일">
                <input
                  type="date"
                  className={inputClass}
                  value={apcForm.periodEnd}
                  onChange={(e) =>
                    setApcForm((prev) => ({
                      ...prev,
                      periodEnd: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="현재 실적">
                <input
                  className={inputClass}
                  value={apcForm.currentAmount}
                  onChange={(e) =>
                    setApcForm((prev) => ({
                      ...prev,
                      currentAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Period 목표 (기본 340만원)">
                <input
                  className={inputClass}
                  value={apcForm.targetAmount}
                  onChange={(e) =>
                    setApcForm((prev) => ({
                      ...prev,
                      targetAmount: e.target.value,
                    }))
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    runSave(async () => {
                      const client = createClient();
                      await upsertApcProgress(client, {
                        mpId: apcForm.mpId,
                        year: Number(apcForm.year),
                        period: Number(apcForm.period),
                        periodStart: apcForm.periodStart,
                        periodEnd: apcForm.periodEnd,
                        currentAmount: Number(apcForm.currentAmount) || 0,
                        targetAmount: Number(apcForm.targetAmount) || 3400000,
                      });
                    })
                  }
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  APC Period 저장
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </SectionCard>
  );
}
