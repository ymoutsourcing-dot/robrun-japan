import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { Lock, CheckCircle2, AlertTriangle } from "lucide-react";
import { items, displayNameEn, displayNameJa } from "../../lib/data";
import { JAIL, assetsForYears, jailTimeGuide, minDaysFor, yearsFromAssets } from "../../lib/guides";
import { SourceTag } from "../GuideBody";
import jailJson from "../../../data/guides/jail-time.json";

interface CourtItems {
  charges: { en: string; ja: string; note: string }[];
  money: { group: string; en: string; ja: string; note: string; ex1: string; ex2: string; ex3?: string; ex4?: string }[];
  totals: { label: string; ex1: string; ex2: string; ex3?: string; ex4?: string }[];
  source: string;
}
const COURT = (jailJson as unknown as { courtItems: CourtItems }).courtItems;
import { money } from "../../lib/format";
import { useProgress } from "../../store/progress";
import { ItemIcon, Section, TierBadge } from "../ui";

const gated = items.filter((i) => i.requiredImprisonmentYears > 0).sort((a, b) => a.requiredImprisonmentYears - b.requiredImprisonmentYears);

/** 服役年数ガイド：注意書き・解放一覧・資産→年数の計算機 */
export default function JailExtras() {
  const jailYears = useProgress((s) => s.jailYears);
  const setJailYears = useProgress((s) => s.setJailYears);
  const researched = useProgress((s) => s.researched);
  const [assets, setAssets] = useState("5000000");
  const [debt, setDebt] = useState(false);
  const assetsNum = Number(assets.replace(/[^\d]/g, "")) || 0;
  const cur = jailYears ?? 0;
  return (
    <>
      <div className="flex gap-2 rounded-lg border border-money/50 bg-money/5 p-3 text-sm">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-money" />
        <p>
          年数の計算式と上限（1日{JAIL.perDay}年・累計{JAIL.total.toLocaleString()}年・1州{JAIL.perState}年）は<strong>Kefir未発表</strong>で、ゲーム設定値を掲載しているファンサイト（robrun.info）の数値です。
          上限が「ある」ことは公式パッチノートで確認済みです。アップデートで変わる可能性があります。
        </p>
      </div>

      {/* 計算機 */}
      <Section title="あなたの服役年数で解放できるShipments">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          現在の累計服役年数:
          <input
            type="number"
            min={0}
            max={JAIL.total}
            inputMode="numeric"
            value={jailYears ?? ""}
            onChange={(e) => setJailYears(e.target.value === "" ? null : Math.max(0, Number(e.target.value)))}
            placeholder="例: 41"
            className="w-24 rounded-md border border-line bg-bg px-2 py-1 font-mono outline-none focus:border-neon"
          />
          年
          <span className="text-xs text-muted">（刑務所の画面上部に表示。ブラウザに保存されます）</span>
        </label>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="p-1.5">Shipments</th>
                <th className="p-1.5 text-right">必要年数</th>
                <th className="p-1.5 text-right">あと</th>
                <th className="p-1.5 text-right">最短日数*</th>
                <th className="p-1.5 text-center">地区Lv</th>
                <th className="p-1.5 text-right">研究費</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {gated.map((it) => {
                const missing = Math.max(0, it.requiredImprisonmentYears - cur);
                const ok = jailYears !== null && missing === 0;
                const done = researched.includes(it.id);
                return (
                  <tr key={it.id} className={ok ? "bg-neon/5" : ""}>
                    <td className="p-1.5">
                      <Link to={`/shipments/${it.id}`} className="flex items-center gap-2 hover:underline">
                        <ItemIcon item={it} size={13} />
                        <span>
                          <span className={`block font-bold ${done ? "text-neon" : ""}`}>
                            {displayNameJa(it)} {done && <CheckCircle2 size={12} className="inline" />}
                          </span>
                          <span className="block font-mono text-[11px] text-gray-300">{displayNameEn(it)}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="p-1.5 text-right font-mono text-danger">
                      <Lock size={11} className="inline" /> {it.requiredImprisonmentYears}
                    </td>
                    <td className="p-1.5 text-right font-mono">
                      {jailYears === null ? "—" : ok ? <span className="text-neon">達成</span> : `${missing}年`}
                    </td>
                    <td className="p-1.5 text-right font-mono">{jailYears === null ? `${minDaysFor(it.requiredImprisonmentYears)}日` : ok ? "—" : `${minDaysFor(missing)}日`}</td>
                    <td className="p-1.5 text-center">
                      <TierBadge level={it.requiredSettlementLevel} />
                    </td>
                    <td className="p-1.5 text-right font-mono text-money">{money(it.researchCost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          必要年数はゲームデータ（Shipmentsの解放条件）。*最短日数＝不足年数 ÷ 1日上限{JAIL.perDay}年（ファン情報に基づく算出値）。実際は1州{JAIL.perState}年の上限とワイプ周期（7日）も関係します。
        </p>
      </Section>

      <Section title="資産額 → 獲得年数（1回のワイプ・1州あたり）">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          ワイプ時の資産額 $
          <input
            value={assets}
            inputMode="numeric"
            onChange={(e) => setAssets(e.target.value)}
            className="w-40 rounded-md border border-line bg-bg px-2 py-1 font-mono outline-none focus:border-neon"
          />
          → <span className="font-mono text-xl text-money">{Math.min(JAIL.perState, yearsFromAssets(assetsNum) + (debt ? 10 : 0))}年</span>
        </label>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={debt} onChange={(e) => setDebt(e.target.checked)} className="accent-[#5cff8a]" />
          Lenny への借金（$1,000,000）を返済済み（+10年。返済した$1,000,000は資産額に入れない）
        </label>
        <p className="mt-2 text-xs text-muted">
          計算式: 資産 ${JAIL.perAmount.toLocaleString()} ごとに1年（端数切り捨て・1州で最大{JAIL.perState}年）。ワイプの判決画面2回の実例と一致。上限の数値はファン情報。
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {[10, 20, 30, 40].map((y) => (
            <div key={y} className="rounded-md border border-line bg-bg-card p-2">
              <p className="text-xs text-muted">{y}年に必要な資産</p>
              <p className="font-mono text-money">{money(assetsForYears(y))}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="判決画面（COURT RULING）の項目">
        <p className="mb-2 text-xs text-muted">ワイプ後に出る判決画面の各項目と意味。例1〜4はプレイヤーの実際の判決（2026/11/23・11/30・12/07・12/14）。</p>
        <h3 className="mb-1 text-sm font-bold text-neon">罪状（CHARGES）</h3>
        <ul className="mb-3 space-y-1 text-sm">
          {COURT.charges.map((c) => (
            <li key={c.en} className="flex flex-wrap gap-x-2">
              <span className="font-bold">{c.ja}</span>
              <span className="font-mono text-xs text-gray-400">{c.en}</span>
              <span className="text-xs text-muted">{c.note}</span>
            </li>
          ))}
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="p-1.5">項目</th>
                <th className="p-1.5">意味</th>
                <th className="p-1.5 text-right">例1</th>
                <th className="p-1.5 text-right">例2</th>
                <th className="p-1.5 text-right">例3</th>
                <th className="p-1.5 text-right">例4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {COURT.money.map((m, i) => (
                <Fragment key={m.en}>
                  {(i === 0 || COURT.money[i - 1].group !== m.group) && (
                    <tr>
                      <td colSpan={6} className="pt-3 text-xs font-bold text-neon">
                        {m.group}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td className="p-1.5">
                      <span className="block font-bold">{m.ja}</span>
                      <span className="block font-mono text-[11px] text-gray-400">{m.en}</span>
                    </td>
                    <td className="p-1.5 text-xs text-muted">{m.note}</td>
                    <td className="p-1.5 text-right font-mono">{m.ex1}</td>
                    <td className="p-1.5 text-right font-mono">{m.ex2}</td>
                    <td className="p-1.5 text-right font-mono">{m.ex3 ?? "—"}</td>
                    <td className="p-1.5 text-right font-mono">{m.ex4 ?? "—"}</td>
                  </tr>
                </Fragment>
              ))}
              {COURT.totals.map((t) => (
                <tr key={t.label} className="font-bold">
                  <td className="p-1.5" colSpan={2}>
                    {t.label}
                  </td>
                  <td className="p-1.5 text-right font-mono text-money">{t.ex1}</td>
                  <td className="p-1.5 text-right font-mono text-money">{t.ex2}</td>
                  <td className="p-1.5 text-right font-mono text-money">{t.ex3 ?? "—"}</td>
                  <td className="p-1.5 text-right font-mono text-money">{t.ex4 ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          例1：$5,608,169 ÷ $500,000 → 11年。例2：借金返済の1,000,000を除いた $7,712,914 → 15年＋借金返済10年＝25年。例3：$33,007,264 は66年分だが、1州の上限40年。例4：$43,292,544 で40年。罪状は4回とも年数に影響していない。
        </p>
        <p className="mt-1">
          <SourceTag source={jailTimeGuide.sources[COURT.source]} />
        </p>
      </Section>
    </>
  );
}
