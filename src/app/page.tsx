import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return (
    <div>
      {/* ヒーローバナー */}
      <div
        className="relative w-full overflow-hidden"
        style={{ height: "340px" }}
      >
        <img
          src="/golf-course.jpg"
          alt="ゴルフコース"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
          <p className="text-sm tracking-widest mb-2 opacity-80">
            令和9年度　開催予定
          </p>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight drop-shadow mb-4">
            一高・二高・三高<br />同窓会ゴルフ対抗戦
          </h1>
          <p className="text-sm opacity-80">詳細は令和9年1月公開予定</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* タイトル */}
        <h1 className="text-2xl font-bold text-center mb-2">
          令和9年度 一高・二高・三高同窓会ゴルフ対抗戦のご案内
        </h1>
        <p className="text-right text-sm text-gray-600 mb-4">令和8年12月吉日</p>

        {/* 宛先・差出人 */}
        <p className="mb-1">同窓会会員各位</p>
        <div className="text-right mb-6">
          <p>一高・二高・三高同窓会ゴルフ対抗戦実行委員会</p>
        </div>

        {/* 挨拶文 */}
        <div className="mb-6 leading-relaxed text-sm">
          <p className="mb-2">
            拝啓　同窓会会員の皆様には益々ご健勝にてご活躍のこととお慶び申し上げます。
          </p>
          <p className="mb-2">
            標記の一高・二高・三高同窓会ゴルフ対抗戦を令和9年度も開催する予定です。
          </p>
          <p className="mb-2">
            令和9年度の対抗戦の詳細は、令和9年1月にUP予定です。
          </p>
          <p className="text-right">敬具</p>
        </div>

        <p className="text-center font-bold text-lg mb-6">記</p>

        {/* Coming soon */}
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 mb-8 text-center">
          <p className="text-3xl font-bold text-gray-400 mb-3">Coming Soon</p>
          <p className="text-sm text-gray-500">令和9年1月公開予定</p>
        </div>

        {/* ボタン */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/pairings"
            className="border-2 border-[var(--primary)] text-[var(--primary)] px-8 py-3 rounded-lg text-center font-bold hover:bg-red-50 transition-colors"
          >
            令和8年度 組合せ表を見る
          </Link>
        </div>
      </div>
    </div>
  );
}
