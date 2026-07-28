# 経過時間トラッカー

登録した活動について、**最後に記録した時刻から現在までの経過時間**を一覧表示するPWA。

- 起きてから何時間経ったか
- 最後に食事してから何時間経ったか
- 薬を飲んでから何時間経ったか

ストップウォッチではなく「最終記録時刻」を管理し、経過時間は端末側で
`現在時刻 − 最終記録時刻` として計算する。サーバーには記録時刻のみを保存する設計
(現段階は localStorage のみ。同期は後述)。

## 開発

```bash
npm install
npm run dev        # 開発サーバー (http://localhost:3000)
npm test           # Vitest 一括実行
npm run test:watch # Vitest ウォッチ
npm run lint       # ESLint
npm run build      # プロダクションビルド
npm run icons      # PWAアイコンPNGの再生成 (scripts/gen-icons.mjs)
```

## 実装済み(プロトタイプ範囲)

- 活動の追加・編集・削除(削除時は履歴も削除、確認ダイアログあり)
- 「今、◯◯」ボタンで現在時刻を記録(連打による重複記録ガードつき)
- 「時刻を指定」:15分前 / 30分前 / 1時間前 / 今日の時刻 / 日付と時刻
  (未来時刻は拒否)
- 経過時間の自動更新表示:「48秒」「12分」「1時間05分」「2日3時間」
  (秒表示は項目ごとにオプトイン。無効時は1分ごと更新)
- 履歴一覧:記録時刻の修正・削除、前回からの間隔表示
- 記録直後の Undo(約10秒)
- 初回起動時のテンプレート選択(起床・仕事・食事・休憩・水・薬)
- 経過時間の目安(しきい値)設定と超過バッジ表示、タブを開いている間のブラウザ通知
- PWA(manifest + Service Worker。本番ビルドでのみSW登録)
- ダークモード(OS設定に追従)、キーボード操作、スクリーンリーダー用ラベル
- 別タブとの状態同期(storage イベント)

## まだやっていないこと(仕様書のMVP残り)

- 認証(Google / マジックリンク)と Supabase による複数端末同期
  - `src/lib/store.ts` は純粋関数、永続化は `src/lib/storage.ts` に分離してあるため、
    ここを Supabase 実装に差し替える
- 通知のバックグラウンド配信(現状はタブを開いている間のみ)
- セッション型活動(開始/終了の管理)

## Mac メニューバーアプリ(Elapsed)

`macos/` に、経過時間をメニューバーに常時表示するSwift製コンパニオンアプリがある
(時間盲対応の「見に行かなくても見える」用。UIは英語)。

```bash
cd macos
./build.sh                             # build/Elapsed.app を生成(要: Xcode CLT)
cp -r build/Elapsed.app /Applications/ # インストール
open /Applications/Elapsed.app
```

- メニューバーに「💻 3h41m」のように表示(超過項目を優先、30秒ごと更新)
- クリックでポップオーバーにWebアプリ本体を表示、そこから記録できる
- 右クリックで Refresh / Open in Browser / Quit
- データはアプリ内WKWebViewのlocalStorage(ブラウザとは別)。Macではこのアプリに
  一本化して使う想定。ログイン項目に追加すれば自動起動する

## 構成

```
src/
  lib/        純粋ロジック(型・フォーマッタ・状態操作・永続化・バリデーション)
  hooks/      useTracker(状態管理+localStorage)、useNow(時刻tick)
  components/ TrackerApp(メイン画面)、ActivityCard、各ダイアログ、Undoトースト
  app/        Next.js App Router(layout / page / globals.css / icon.svg)
public/
  manifest.webmanifest, sw.js, icons/
scripts/
  gen-icons.mjs  PWAアイコンPNG生成(依存パッケージなし)
```

データ構造は仕様書の `activities` / `records` に対応。記録時刻は ISO 8601 (UTC) で
保存し、表示時に端末タイムゾーンへ変換する。最終記録時刻は records の最新データから
導出する。
