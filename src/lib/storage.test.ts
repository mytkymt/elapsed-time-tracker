import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY, loadState, saveState } from "./storage";
import { addActivity, addRecord, emptyState } from "./store";

const NOW = new Date("2026-07-17T03:00:00.000Z");

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("保存した状態を復元できる", () => {
    let state = addActivity(
      emptyState(),
      { name: "起きてから", buttonLabel: "いま起きた", icon: "☀️" },
      NOW,
    );
    state = addRecord(state, state.activities[0].id, NOW, NOW).state;
    state = { ...state, initialized: true };

    saveState(state);
    const loaded = loadState();
    expect(loaded).toEqual(state);
  });

  it("データがなければ空の状態を返す", () => {
    expect(loadState()).toEqual(emptyState());
  });

  it("壊れたデータは空の状態にフォールバックする", () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(loadState()).toEqual(emptyState());

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadState()).toEqual(emptyState());
  });
});
