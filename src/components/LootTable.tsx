import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, MapPin, Search, ShoppingCart, Shuffle, Sparkles, X } from "lucide-react";
import { LootIcon, lootItems, ObtainLines, obtainText, type LootItem } from "./ObtainInfo";
import { money, RARITY_COLOR, RARITY_JA } from "../lib/format";

const cap = (r: string) => r.charAt(0).toUpperCase() + r.slice(1);
const RARITY_ORDER = ["common", "uncommon", "rare", "epic", "legendary", "exotic"];
const KINDS = [...new Set(lootItems.map((i) => i.kindJa))].sort((a, b) => a.localeCompare(b, "ja"));

function Rarity({ r }: { r: string }) {
  const k = cap(r);
  return <span className={`shrink-0 rounded border px-1 text-[11px] ${RARITY_COLOR[k] ?? ""}`}>{RARITY_JA[k] ?? r}</span>;
}

function Row({ it }: { it: LootItem }) {
  const [open, setOpen] = useState(false);
  const o = it.obtain;
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`group flex w-full flex-wrap items-center gap-x-2 gap-y-0.5 px-2 py-1.5 text-left hover:bg-bg-hover ${open ? "bg-bg-hover" : ""}`}
      >
        <LootIcon id={it.id} size={30} />
        <Rarity r={it.rarity} />
        <span className={`min-w-0 flex-1 basis-[55%] truncate sm:basis-0 group-hover:text-neon ${open ? "text-neon" : ""}`}>
          {it.nameJa ? (
            <>
              <span className="font-bold">{it.nameJa}</span> <span className="font-mono text-[11px] text-gray-400">{it.nameEn}</span>
            </>
          ) : (
            <span className="font-mono">{it.nameEn}</span>
          )}
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          <span className="rounded bg-white/5 px-1.5 text-[11px] text-sky-200">{it.kindJa}</span>
          <span className="flex w-14 justify-end gap-0.5" aria-label="入手方法">
            {o.special && <Sparkles size={13} className="text-pink-300" />}
            {o.loot && <MapPin size={13} className="text-neon" />}
            {o.shops && <ShoppingCart size={13} className="text-sky-300" />}
            {o.random && <Shuffle size={13} className="text-yellow-300" />}
          </span>
          <span className="w-20 text-right font-mono text-xs text-money">{it.sale != null ? money(it.sale) : "—"}</span>
          <ChevronDown size={13} className={`shrink-0 text-muted transition-transform ${open ? "rotate-180 text-neon" : ""}`} />
        </span>
      </button>
      {open && (
        <div className="mx-2 mb-2 space-y-1 border-l-2 border-neon/60 bg-bg py-1.5 pl-2 pr-1 text-xs">
          {it.descEn && <p className="italic text-gray-300">“{it.descEn}”</p>}
          <p>
            売値（故買屋）：<span className="font-mono text-money">{it.sale != null ? money(it.sale) : "なし・未確認"}</span>
            <span className="ml-3 text-muted">
              種別：{it.kindJa}（ゲームのカテゴリー：{it.catalogJa} {it.catalogEn}）　ID: {it.id}
            </span>
          </p>
          <ObtainLines o={o} />
        </div>
      )}
    </li>
  );
}

/** 拾える品・売り物（Shipments 以外のアイテム）の一覧 */
export default function LootTable() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [kind, setKind] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [how, setHow] = useState<"all" | "loot" | "shops" | "random">("all");
  const [sort, setSort] = useState<"sale-desc" | "sale-asc" | "name" | "rarity">("sale-desc");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return lootItems
      .filter((it) => {
        if (kind !== "all" && it.kindJa !== kind) return false;
        if (rarity !== "all" && it.rarity !== rarity) return false;
        if (how !== "all" && !it.obtain[how]) return false;
        if (!s) return true;
        return (
          it.nameEn.toLowerCase().includes(s) ||
          (it.nameJa ?? "").includes(q.trim()) ||
          it.kindJa.includes(q.trim()) ||
          it.id.includes(s) ||
          obtainText(it.obtain).includes(q.trim())
        );
      })
      .sort((a, b) =>
        sort === "sale-desc"
          ? (b.sale ?? -1) - (a.sale ?? -1)
          : sort === "sale-asc"
            ? (a.sale ?? Infinity) - (b.sale ?? Infinity)
            : sort === "rarity"
              ? RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
              : (a.nameJa ?? a.nameEn).localeCompare(b.nameJa ?? b.nameEn, "ja"),
      );
  }, [q, kind, rarity, how, sort]);

  const sel = "rounded-md border border-line bg-bg px-2 py-1.5 text-sm";
  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        強盗で拾う品・店で買える品など、研究ツリー以外のアイテム {lootItems.length} 種。行を押すと説明文と入手場所が開きます。種別（美術品・宝飾品など）は本サイトがアイテムの種類で分けたもの。アイコンはプレイヤー提供のゲーム画面から切り抜いたもので、まだ一部だけ。
      </p>
      <div className="mb-3 grid gap-2 rounded-xl border border-line bg-bg-panel p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search size={15} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="名前・種別・入手場所で検索（例：宝くじ、Lottery、アートギャラリー）"
            className="w-full rounded-md border border-line bg-bg py-1.5 pl-7 pr-7 text-sm outline-none focus:border-neon"
          />
          {q && (
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted" onClick={() => setQ("")} aria-label="クリア">
              <X size={14} />
            </button>
          )}
        </div>
        <select className={sel} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="種別">
          <option value="all">種別: すべて</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <select className={sel} value={how} onChange={(e) => setHow(e.target.value as typeof how)} aria-label="入手方法">
          <option value="all">入手方法: すべて</option>
          <option value="loot">強盗スポットで見つかる</option>
          <option value="shops">店で買える</option>
          <option value="random">決まった場所なし（ランダム）</option>
        </select>
        <select className={sel} value={rarity} onChange={(e) => setRarity(e.target.value)} aria-label="レアリティ">
          <option value="all">レアリティ: すべて</option>
          {RARITY_ORDER.map((r) => (
            <option key={r} value={r}>
              {RARITY_JA[cap(r)]}
            </option>
          ))}
        </select>
        <select className={sel} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="並び替え">
          <option value="sale-desc">売値が高い順</option>
          <option value="sale-asc">売値が安い順</option>
          <option value="rarity">レアリティ順</option>
          <option value="name">名前順</option>
        </select>
      </div>
      <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span>{list.length} 件</span>
        <span className="flex items-center gap-1"><MapPin size={12} className="text-neon" />強盗スポット</span>
        <span className="flex items-center gap-1"><ShoppingCart size={12} className="text-sky-300" />店で買える</span>
        <span className="flex items-center gap-1"><Shuffle size={12} className="text-yellow-300" />ランダム</span>
        <span className="flex items-center gap-1"><Sparkles size={12} className="text-pink-300" />特別な入手方法</span>
        <span>売値は故買屋・悪名レベル1</span>
      </p>
      <ul className="divide-y divide-line/60 overflow-hidden rounded-xl border border-line bg-bg-card text-sm">
        {list.map((it) => (
          <Row key={it.id} it={it} />
        ))}
      </ul>
      {list.length === 0 && <p className="p-6 text-center text-muted">条件に一致するアイテムがありません。</p>}
      <p className="mt-2 text-xs text-muted">
        出典：名前・説明文・カテゴリーと、強盗スポット・店の品ぞろえ・買値は{" "}
        <a href="https://robrunguide.app/en-US/map/looty-bay" target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">Rob Run Guide</a>
        （ゲームファイル由来）。売値と「決まった場所なし」は{" "}
        <a href="https://robrun.info/" target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">robrun.info の各アイテムページ</a>
        （2026-11-28取得）。
      </p>
    </div>
  );
}
