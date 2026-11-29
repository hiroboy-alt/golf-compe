"use client";

import { useState } from "react";
import Link from "next/link";

type Companion = {
  school: string;
  graduation_number: string;
  name: string;
  birth_date: string;
  prize_donation: string;
  prize_item: string;
};

type FormData = {
  school: string;
  graduation_number: string;
  name: string;
  birth_date: string;
  phone: string;
  email: string;
  companion_count: string;
  caddy_preference: string;
  prize_donation: string;
  prize_item: string;
};

function calcGraduationNumber(birthDate: string, school: string): string {
  if (!birthDate || !school) return "";
  const d = new Date(birthDate);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  // 4月2日以降がその年度の学年起点
  const academicYear = m > 4 || (m === 4 && day >= 2) ? y : y - 1;
  const n = school === "三高"
    ? 29 + (academicYear - 1975)
    : 41 + (academicYear - 1970);
  return n > 0 ? String(n) : "";
}

const initialForm: FormData = {
  school: "",
  graduation_number: "",
  name: "",
  birth_date: "1960-01-01",
  phone: "",
  email: "",
  companion_count: "0",
  caddy_preference: "",
  prize_donation: "無",
  prize_item: "",
};

const emptyCompanion = (): Companion => ({
  school: "",
  graduation_number: "",
  name: "",
  birth_date: "1960-01-01",
  prize_donation: "無",
  prize_item: "",
});

const inputCls =
  "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]";
const radioCls = "accent-[var(--primary)]";
const SCHOOLS = ["一高", "二高", "三高"] as const;

export default function EntryPage() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [step, setStep] = useState<"input" | "confirm" | "done">("input");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const ENTRY_OPEN = false; // 令和9年3月頃に申込開始予定

  const update = (field: keyof FormData, value: string) => {
    if (field === "companion_count") {
      const n = parseInt(value, 10);
      setCompanions((prev) => {
        const arr = [...prev];
        while (arr.length < n) arr.push(emptyCompanion());
        return arr.slice(0, n);
      });
    }
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "school" || field === "birth_date") {
        next.graduation_number = calcGraduationNumber(
          field === "birth_date" ? value : prev.birth_date,
          field === "school" ? value : prev.school,
        );
      }
      return next;
    });
  };

  const updateCompanion = (idx: number, field: keyof Companion, value: string) =>
    setCompanions((prev) => prev.map((c, i) => {
      if (i !== idx) return c;
      const updated = { ...c, [field]: value };
      if (field === "school" || field === "birth_date") {
        updated.graduation_number = calcGraduationNumber(
          field === "birth_date" ? value : c.birth_date,
          field === "school" ? value : c.school,
        );
      }
      return updated;
    }));

  const validate = (): string | null => {
    if (!form.school) return "高校を選択してください。";
    if (!form.name.trim()) return "氏名を入力してください。";
    if (!form.phone.trim()) return "電話番号を入力してください。";
    if (!form.email.trim()) return "メールアドレスを入力してください。";
    if (!form.caddy_preference) return "キャディ希望を選択してください。";
    for (let i = 0; i < companions.length; i++) {
      if (!companions[i].school) return `同伴者${i + 1}の高校を選択してください。`;
      if (!companions[i].name.trim()) return `同伴者${i + 1}の氏名を入力してください。`;
    }
    return null;
  };

  const handleConfirm = () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setStep("confirm");
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, companions }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "送信に失敗しました。");
      }
      setStep("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "送信エラー");
    } finally {
      setSubmitting(false);
    }
  };

  if (!ENTRY_OPEN) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">参加申込の受付準備中</h1>
        <p className="text-gray-600 mb-2">詳細確定後、申込を開始します。</p>
        <p className="text-gray-500 text-sm mb-6">令和9年3月頃 申込開始予定</p>
        <Link href="/" className="text-blue-600 hover:underline">トップページに戻る</Link>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 rounded-lg p-8">
          <h1 className="text-2xl font-bold text-[var(--primary)] mb-4">申込を受け付けました</h1>
          <p className="text-gray-700 mb-6">
            ご参加ありがとうございます。組合せ表は本サイトで公開予定です。
          </p>
          <Link href="/" className="text-blue-600 hover:underline">トップページに戻る</Link>
        </div>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold text-center mb-6">申込内容の確認</h1>
        <div className="bg-white rounded-lg shadow p-6 mb-4 space-y-3 text-sm">
          <ConfirmRow label="高校" value={form.school} />
          <ConfirmRow label="回生" value={form.graduation_number ? `${form.graduation_number}回` : "—"} />
          <ConfirmRow label="氏名" value={form.name} />
          <ConfirmRow label="生年月日" value={form.birth_date} />
          <ConfirmRow label="電話番号" value={form.phone} />
          <ConfirmRow label="メールアドレス" value={form.email} />
          <ConfirmRow label="キャディ希望" value={form.caddy_preference} />
          <ConfirmRow label="協賛品" value={form.prize_donation === "有" ? `有（${form.prize_item}）` : "無"} />
        </div>

        {companions.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-4 space-y-4 text-sm">
            <p className="font-bold">同伴者</p>
            {companions.map((c, i) => (
              <div key={i} className="border-l-4 border-[var(--primary)] pl-3 space-y-1">
                <p className="font-bold text-xs text-gray-500">同伴者 {i + 1}</p>
                <ConfirmRow label="高校" value={c.school} />
                <ConfirmRow label="回生" value={c.graduation_number ? `${c.graduation_number}回` : "—"} />
                <ConfirmRow label="氏名" value={c.name} />
                <ConfirmRow label="生年月日" value={c.birth_date} />
                <ConfirmRow label="協賛品" value={c.prize_donation === "有" ? `有（${c.prize_item}）` : "無"} />
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setStep("input")}
            className="px-6 py-2 border border-gray-400 rounded-lg hover:bg-gray-50"
          >
            修正する
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 bg-[var(--primary)] text-white rounded-lg font-bold hover:bg-[var(--primary-light)] disabled:opacity-50"
          >
            {submitting ? "送信中..." : "送信する"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-center mb-6">
        一高・二高・三高同窓会ゴルフ対抗戦　参加申込
      </h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">

        {/* ① 高校 */}
        <fieldset>
          <legend className="font-bold text-sm mb-2">① 高校 <Req /></legend>
          <div className="flex gap-6">
            {SCHOOLS.map((s) => (
              <label key={s} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="school" value={s} checked={form.school === s}
                  onChange={(e) => update("school", e.target.value)} className={radioCls} />
                {s}
              </label>
            ))}
          </div>
        </fieldset>

        {/* ② 何回生（生年月日と高校から自動計算） */}
        <div>
          <label className="block font-bold text-sm mb-1">② 何回生</label>
          {form.graduation_number
            ? <p className="text-base font-bold text-[var(--primary)]">{form.graduation_number}回生</p>
            : <p className="text-sm text-gray-400">高校と生年月日を入力すると自動計算されます</p>
          }
        </div>

        {/* ③ 氏名 */}
        <div>
          <label className="block font-bold text-sm mb-1">③ 氏名 <Req /></label>
          <input type="text" value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputCls} placeholder="例：山田 太郎" />
        </div>

        {/* ④ 生年月日 */}
        <div>
          <label className="block font-bold text-sm mb-1">④ 生年月日</label>
          <input type="date" value={form.birth_date}
            onChange={(e) => update("birth_date", e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
        </div>

        {/* ⑤ 電話番号 */}
        <div>
          <label className="block font-bold text-sm mb-1">⑤ 電話番号（当日連絡可能な番号） <Req /></label>
          <input type="tel" value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={inputCls} placeholder="例：090-1234-5678" />
        </div>

        {/* ⑥ メールアドレス */}
        <div>
          <label className="block font-bold text-sm mb-1">⑥ メールアドレス <Req /></label>
          <input type="email" value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputCls} placeholder="例：taro@example.com" />
        </div>

        {/* ⑦ 同伴者人数 */}
        <div>
          <label className="block font-bold text-sm mb-2">⑦ 同伴者人数</label>
          <select value={form.companion_count}
            onChange={(e) => update("companion_count", e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]">
            <option value="0">なし</option>
            <option value="1">1名</option>
            <option value="2">2名</option>
            <option value="3">3名</option>
          </select>
        </div>

        {/* 同伴者フォーム */}
        {companions.map((c, i) => (
          <div key={i} className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-4">
            <p className="font-bold text-sm text-[var(--primary)]">同伴者 {i + 1}</p>

            <fieldset>
              <legend className="text-xs font-bold mb-1">① 高校 <Req /></legend>
              <div className="flex gap-6">
                {SCHOOLS.map((s) => (
                  <label key={s} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input type="radio" name={`companion_school_${i}`} value={s}
                      checked={c.school === s}
                      onChange={(e) => updateCompanion(i, "school", e.target.value)}
                      className={radioCls} />
                    {s}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label className="block text-xs font-bold mb-1">② 何回生</label>
              {c.graduation_number
                ? <p className="text-sm font-bold text-[var(--primary)]">{c.graduation_number}回生</p>
                : <p className="text-xs text-gray-400">高校と生年月日を入力すると自動計算されます</p>
              }
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">③ 氏名 <Req /></label>
              <input type="text" value={c.name}
                onChange={(e) => updateCompanion(i, "name", e.target.value)}
                className={inputCls} placeholder="例：鈴木 花子" />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">④ 生年月日</label>
              <input type="date" value={c.birth_date}
                onChange={(e) => updateCompanion(i, "birth_date", e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
            </div>

            <fieldset>
              <legend className="text-xs font-bold mb-1">⑧ 協賛品</legend>
              <div className="flex gap-6 mb-2">
                {["有", "無"].map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input type="radio" name={`companion_prize_${i}`} value={v}
                      checked={c.prize_donation === v}
                      onChange={(e) => updateCompanion(i, "prize_donation", e.target.value)}
                      className={radioCls} />
                    {v}
                  </label>
                ))}
              </div>
              {c.prize_donation === "有" && (
                <input type="text" value={c.prize_item}
                  onChange={(e) => updateCompanion(i, "prize_item", e.target.value)}
                  className={inputCls} placeholder="品目をご記入ください" />
              )}
            </fieldset>
          </div>
        ))}

        {/* ⑧ キャディ希望 */}
        <fieldset>
          <legend className="font-bold text-sm mb-2">⑧ キャディ希望 <Req /></legend>
          <div className="flex gap-6">
            {["有", "無"].map((v) => (
              <label key={v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="caddy_preference" value={v}
                  checked={form.caddy_preference === v}
                  onChange={(e) => update("caddy_preference", e.target.value)}
                  className={radioCls} />
                {v}
              </label>
            ))}
          </div>
        </fieldset>

        {/* ⑨ 協賛品 */}
        <fieldset>
          <legend className="font-bold text-sm mb-2">⑨ 協賛品</legend>
          <div className="flex gap-6 mb-2">
            {["有", "無"].map((v) => (
              <label key={v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="prize_donation" value={v}
                  checked={form.prize_donation === v}
                  onChange={(e) => update("prize_donation", e.target.value)}
                  className={radioCls} />
                {v}
              </label>
            ))}
          </div>
          {form.prize_donation === "有" && (
            <input type="text" value={form.prize_item}
              onChange={(e) => update("prize_item", e.target.value)}
              className={inputCls} placeholder="品目をご記入ください" />
          )}
        </fieldset>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button onClick={handleConfirm}
          className="w-full bg-[var(--primary)] text-white py-3 rounded-lg font-bold hover:bg-[var(--primary-light)] transition-colors">
          確認画面へ
        </button>
      </div>
    </div>
  );
}

function Req() {
  return <span className="text-red-500 ml-1">*</span>;
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex border-b border-gray-100 pb-2">
      <span className="w-32 font-bold text-gray-600 shrink-0 text-xs">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
}
