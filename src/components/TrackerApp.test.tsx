import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TrackerApp from "./TrackerApp";
import { LocaleProvider } from "./LocaleProvider";
import { loadState, saveState } from "@/lib/storage";
import { addActivity, emptyState } from "@/lib/store";
import { LOCALE_STORAGE_KEY } from "@/lib/i18n";

function renderApp() {
  return render(
    <LocaleProvider>
      <TrackerApp />
    </LocaleProvider>,
  );
}

function seedInitialized() {
  const state = {
    ...addActivity(
      emptyState(),
      { name: "ご飯を食べてから", buttonLabel: "食べた", icon: "🍚" },
      new Date(),
    ),
    initialized: true,
  };
  saveState(state);
  return state;
}

describe("TrackerApp", () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    // jsdomのnavigator.languageはen-USのため、既定の日本語UIを明示する
    localStorage.setItem(LOCALE_STORAGE_KEY, "ja");
    vi.restoreAllMocks();
  });

  it("初回起動時はテンプレート選択を表示し、選択した項目で開始できる", async () => {
    const user = userEvent.setup();
    renderApp();

    const startButton = await screen.findByRole("button", {
      name: /選んだ\d+件で始める/,
    });
    await user.click(startButton);

    // 一覧画面に遷移し、テンプレートの活動カードが表示される
    expect(await screen.findByRole("article", { name: "起きてから" })).toBeInTheDocument();
    expect(loadState().initialized).toBe(true);
    expect(loadState().activities.length).toBeGreaterThan(0);
  });

  it("記録ボタンで現在時刻が記録され、Undoで取り消せる", async () => {
    seedInitialized();
    const user = userEvent.setup();
    renderApp();

    const card = await screen.findByRole("article", { name: "ご飯を食べてから" });
    expect(within(card).getByText("記録なし")).toBeInTheDocument();

    await user.click(
      within(card).getByRole("button", { name: "「食べた」を時刻を指定して記録" }),
    );
    await user.click(await screen.findByRole("button", { name: "いま「食べた」を記録" }));

    expect(loadState().records).toHaveLength(1);
    expect(await screen.findByText("「食べた」を記録しました")).toBeInTheDocument();

    // Undo で記録が取り消される
    await user.click(screen.getByRole("button", { name: "元に戻す" }));
    expect(loadState().records).toHaveLength(0);
  });

  it("連打しても重複記録されない", async () => {
    seedInitialized();
    const user = userEvent.setup();
    renderApp();

    const card = await screen.findByRole("article", { name: "ご飯を食べてから" });
    await user.click(
      within(card).getByRole("button", { name: "「食べた」を時刻を指定して記録" }),
    );
    const button = await screen.findByRole("button", { name: "いま「食べた」を記録" });
    await user.click(button);
    await user.click(button).catch(() => {});
    await user.click(button).catch(() => {});

    expect(loadState().records).toHaveLength(1);
  });

  it("時刻を指定して過去の時刻を記録できる", async () => {
    seedInitialized();
    const user = userEvent.setup();
    renderApp();

    const card = await screen.findByRole("article", { name: "ご飯を食べてから" });
    await user.click(
      within(card).getByRole("button", { name: "「食べた」を時刻を指定して記録" }),
    );
    await user.click(await screen.findByRole("button", { name: "30分前" }));

    const records = loadState().records;
    expect(records).toHaveLength(1);
    const elapsed = Date.now() - new Date(records[0].recordedAt).getTime();
    expect(elapsed).toBeGreaterThanOrEqual(29 * 60_000);
    expect(elapsed).toBeLessThanOrEqual(31 * 60_000);

    // カードに経過時間が表示される(画面上の now はマウント時刻のため29分になり得る)
    expect(within(card).getByText(/^(29|30)分$/)).toBeInTheDocument();
  });

  it("項目を削除すると確認の上で履歴ごと消える", async () => {
    seedInitialized();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderApp();

    const card = await screen.findByRole("article", { name: "ご飯を食べてから" });
    await user.click(
      within(card).getByRole("button", { name: "ご飯を食べてから のメニュー" }),
    );
    await user.click(screen.getByRole("menuitem", { name: "削除…" }));

    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining("履歴"));
    expect(loadState().activities).toHaveLength(0);
    expect(
      screen.queryByRole("article", { name: "ご飯を食べてから" }),
    ).not.toBeInTheDocument();
  });

  it("言語を英語に切り替えられ、選択が保存される", async () => {
    seedInitialized();
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole("article", { name: "ご飯を食べてから" });
    await user.click(screen.getByRole("button", { name: "Switch to English" }));

    expect(
      await screen.findByRole("heading", { name: /Elapsed Time Tracker/ }),
    ).toBeInTheDocument();
    // 項目名はユーザーデータのまま、UI文字列だけ英語になる
    expect(screen.getByText("ご飯を食べてから")).toBeInTheDocument();
    expect(screen.getByText("Pick a time")).toBeInTheDocument();
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
  });

  it("新しい項目を追加できる", async () => {
    seedInitialized();
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole("article", { name: "ご飯を食べてから" });
    await user.click(screen.getByRole("button", { name: "＋ 項目を追加" }));

    const dialog = await screen.findByRole("dialog", { name: "項目を追加" });
    await user.type(within(dialog).getByLabelText("活動名(必須)"), "薬を飲んでから");
    await user.type(within(dialog).getByLabelText("ボタンに表示する文言"), "服薬した");
    await user.click(within(dialog).getByRole("button", { name: "追加" }));

    expect(
      await screen.findByRole("article", { name: "薬を飲んでから" }),
    ).toBeInTheDocument();
    expect(loadState().activities).toHaveLength(2);
  });
});
