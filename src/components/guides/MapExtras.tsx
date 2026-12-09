import { Link } from "react-router-dom";
import type { MapGuide } from "../../lib/guides";
import { Section } from "../ui";
import { SourceTag } from "../GuideBody";

const LEVEL_CLS: Record<number, string> = {
  1: "border-line text-gray-300",
  2: "border-sky-500 text-sky-300",
  3: "border-money text-money",
};

/** マップ解説：施設一覧と地区一覧（本文の前に表示） */
export default function MapExtras({ guide: g }: { guide: MapGuide }) {
  return (
    <>
      {g.districts && (
        <Section title={g.districtsTitle ?? "地区"}>
          <div className="grid gap-2 sm:grid-cols-2">
            {g.districts.map((d) => (
              <div key={d.nameEn} className="rounded-lg border border-line bg-bg-card p-2.5 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`rounded border px-1 text-xs ${LEVEL_CLS[d.level] ?? ""}`}>Lv{d.level}</span>
                  <span className="font-bold">{d.nameJa}</span>
                  <span className="font-mono text-xs text-gray-300">{d.nameEn}</span>
                </div>
                <p className="mt-1 text-xs text-muted">位置：{d.whereJa}</p>
                <p className="mt-0.5 text-xs">
                  販売センターの売却ボーナス <span className="text-money">{d.saleBonus}</span>
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {d.infraJa.map((n, i) => {
                    const icon = g.places?.find((p) => p.nameJa === n)?.icon;
                    return (
                      <span key={i} className="inline-flex items-center gap-1 rounded bg-bg-hover px-1.5 py-0.5 text-xs text-gray-200 ring-1 ring-line">
                        {icon && <img src={icon} alt="" width={16} height={16} className="h-4 w-4 rounded-sm" />}
                        {n}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {g.districtsNote && <p className="mt-2 text-xs text-muted">※{g.districtsNote}</p>}
          {g.districtsSources && (
            <div className="mt-1 space-y-0.5">
              {g.districtsSources.map((s) => (
                <SourceTag key={s} source={g.sources[s]} />
              ))}
            </div>
          )}
        </Section>
      )}

      {g.places && (
        <Section title={g.placesTitle ?? "施設"}>
          {g.placesNote && <p className="mb-1 text-xs text-muted">{g.placesNote}</p>}
          <ul className="divide-y divide-line/60">
            {g.places.map((p) => (
              <li key={p.nameJa} className="py-2 text-sm">
                <p className="flex items-center gap-2">
                  {p.icon ? (
                    <img src={p.icon} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded" />
                  ) : g.places?.some((x) => x.icon) ? (
                    <span className="inline-block h-8 w-8 shrink-0 rounded border border-dashed border-line/70" aria-hidden />
                  ) : null}
                  <span className="font-bold">{p.nameJa}</span>
                  {p.nameEn && <span className="ml-2 font-mono text-xs text-gray-300">{p.nameEn}</span>}
                </p>
                {p.buffEn && <p className="mt-0.5 font-mono text-xs text-neon/90">“{p.buffEn}”</p>}
                <p className="mt-0.5 leading-relaxed">
                  {p.whatJa}
                  {p.link && (
                    <Link to={p.link} className="ml-1 text-sky-300 hover:underline">
                      →
                    </Link>
                  )}
                </p>
                <p className="mt-0.5">
                  {g.sources[p.source] ? <SourceTag source={g.sources[p.source]} /> : <span className="text-xs text-danger">出典不明: {p.source}</span>}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
