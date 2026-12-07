import { Link } from "react-router-dom";
import { MapPin, ShoppingCart, Shuffle, Sparkles } from "lucide-react";
import lootJson from "../../data/source/loot-items.json";
import shipObtainJson from "../../data/source/shipments-obtain.json";
import lootIconsJson from "../../data/source/loot-icons.json";
import { tipsData } from "../lib/tips";
import { money } from "../lib/format";

export interface Obtain {
  shops?: { price: number; places: string[] }[];
  loot?: string[];
  random?: boolean;
  special?: string;
}
export interface LootItem {
  id: string;
  nameEn: string;
  nameJa: string | null;
  rarity: string;
  catalogEn: string;
  catalogJa: string;
  /** 本サイトの分類（アイテムIDの種類から） */
  kindJa: string;
  sale: number | null;
  descEn: string | null;
  obtain: Obtain;
}

export const lootItems = (lootJson as unknown as { items: LootItem[] }).items;
export const lootById = new Map(lootItems.map((i) => [i.id, i]));
/** アイコンがあるアイテム（プレイヤーのスクショから切り抜き） */
const LOOT_ICONS = new Set((lootIconsJson as { ids: string[] }).ids);

/** 拾える品のアイコン（無ければ空の枠） */
export function LootIcon({ id, size = 28 }: { id: string; size?: number }) {
  return LOOT_ICONS.has(id) ? (
    <img src={`/icons/${id}.webp`} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded" style={{ width: size, height: size }} />
  ) : (
    <span className="inline-block shrink-0 rounded border border-dashed border-line/70" style={{ width: size, height: size }} aria-hidden />
  );
}
/** Shipments アイテムのうち店で買える・強盗スポットで見つかるもの */
export const shipmentObtain = (shipObtainJson as unknown as { items: Record<string, Obtain> }).items;

const PLACE_JA = new Map(tipsData.locations.map((l) => [l.rrgId, l.nameJa]));
export const placeJa = (id: string) => PLACE_JA.get(id) ?? id;
/** 検索用：入手場所の名前をつなげた文字列 */
export const obtainText = (o: Obtain | undefined) =>
  o ? [...(o.loot ?? []), ...(o.shops ?? []).flatMap((s) => s.places)].map(placeJa).join(" ") : "";

/** 入手場所の行（強盗スポット／店と買値／ランダム／特別な入手方法） */
export function ObtainLines({ o, emptyText = "入手場所は未確認。" }: { o: Obtain | undefined; emptyText?: string | null }) {
  const has = o && (o.loot || o.shops || o.random || o.special);
  if (!has) return emptyText ? <p className="text-muted">{emptyText}</p> : null;
  return (
    <>
      {o.special && (
        <p className="flex gap-1">
          <Sparkles size={13} className="mt-0.5 shrink-0 text-pink-300" />
          <span>{o.special}</span>
        </p>
      )}
      {o.loot && (
        <p className="flex gap-1">
          <MapPin size={13} className="mt-0.5 shrink-0 text-neon" />
          <span>
            見つかる強盗スポット：{o.loot.map(placeJa).join("、")}{" "}
            <Link to="/guides/map-looty-bay" className="text-sky-300 underline">
              地図
            </Link>
          </span>
        </p>
      )}
      {o.shops?.map((sh) => (
        <p key={sh.price} className="flex gap-1">
          <ShoppingCart size={13} className="mt-0.5 shrink-0 text-sky-300" />
          <span>
            店で買える：{sh.places.map(placeJa).join("、")}　<span className="font-mono text-money">{money(sh.price)}</span>
            <span className="text-muted">（マスク着用中は断られることがある）</span>
          </span>
        </p>
      ))}
      {o.random && (
        <p className="flex gap-1">
          <Shuffle size={13} className="mt-0.5 shrink-0 text-yellow-300" />
          <span>決まった場所なし：マップのあちこちの金庫・戸棚などを探すと一定確率で出る。</span>
        </p>
      )}
    </>
  );
}
