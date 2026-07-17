import { describe, expect, it } from "vitest";
import {
  addActivity,
  addRecord,
  dayAnchorActivity,
  emptyState,
  lastRecordFor,
  moveActivity,
  recordsFor,
  removeActivity,
  removeRecord,
  sortedActivities,
  updateActivity,
  updateRecordTime,
} from "./store";
import type { TrackerState } from "./types";

const NOW = new Date("2026-07-17T03:00:00.000Z");

function stateWithActivity(): { state: TrackerState; id: string } {
  const state = addActivity(
    emptyState(),
    { name: "ご飯を食べてから", buttonLabel: "食べた", icon: "🍚" },
    NOW,
  );
  return { state, id: state.activities[0].id };
}

describe("activities", () => {
  it("活動を追加できる", () => {
    const { state } = stateWithActivity();
    expect(state.activities).toHaveLength(1);
    expect(state.activities[0]).toMatchObject({
      name: "ご飯を食べてから",
      buttonLabel: "食べた",
      icon: "🍚",
      sortOrder: 0,
      showSeconds: false,
      thresholdMinutes: null,
    });
  });

  it("ボタン文言が空なら活動名を使う", () => {
    const state = addActivity(
      emptyState(),
      { name: "起きてから", buttonLabel: "  ", icon: "☀️" },
      NOW,
    );
    expect(state.activities[0].buttonLabel).toBe("起きてから");
  });

  it("編集できる", () => {
    const { state, id } = stateWithActivity();
    const updated = updateActivity(
      state,
      id,
      { name: "夕飯を食べてから", thresholdMinutes: 240 },
      NOW,
    );
    expect(updated.activities[0].name).toBe("夕飯を食べてから");
    expect(updated.activities[0].thresholdMinutes).toBe(240);
    // 変更していない項目は保持される
    expect(updated.activities[0].icon).toBe("🍚");
  });

  it("削除すると履歴も消える", () => {
    const { state, id } = stateWithActivity();
    const { state: withRecord } = addRecord(state, id, NOW, NOW);
    expect(withRecord.records).toHaveLength(1);
    const removed = removeActivity(withRecord, id);
    expect(removed.activities).toHaveLength(0);
    expect(removed.records).toHaveLength(0);
  });

  it("並び順を入れ替えられる", () => {
    let state = emptyState();
    state = addActivity(state, { name: "A", buttonLabel: "a", icon: "🅰️" }, NOW);
    state = addActivity(state, { name: "B", buttonLabel: "b", icon: "🅱️" }, NOW);
    state = addActivity(state, { name: "C", buttonLabel: "c", icon: "©️" }, NOW);

    const idB = sortedActivities(state)[1].id;
    const moved = moveActivity(state, idB, "up");
    expect(sortedActivities(moved).map((a) => a.name)).toEqual(["B", "A", "C"]);

    // 先頭をさらに上へは動かせない
    const unchanged = moveActivity(moved, idB, "up");
    expect(sortedActivities(unchanged).map((a) => a.name)).toEqual(["B", "A", "C"]);
  });
});

describe("day anchor", () => {
  it("起点は全体で1つだけ(追加時に既存の起点を解除する)", () => {
    let state = addActivity(
      emptyState(),
      { name: "起きてから", buttonLabel: "起きた", icon: "☀️", isDayAnchor: true },
      NOW,
    );
    state = addActivity(
      state,
      { name: "夜勤明けから", buttonLabel: "帰った", icon: "🌙", isDayAnchor: true },
      NOW,
    );
    const anchors = state.activities.filter((a) => a.isDayAnchor);
    expect(anchors).toHaveLength(1);
    expect(anchors[0].name).toBe("夜勤明けから");
  });

  it("編集で起点を移すと元の起点は解除される", () => {
    let state = addActivity(
      emptyState(),
      { name: "起きてから", buttonLabel: "起きた", icon: "☀️", isDayAnchor: true },
      NOW,
    );
    state = addActivity(state, { name: "仕事", buttonLabel: "開始", icon: "💻" }, NOW);
    const workId = state.activities[1].id;
    state = updateActivity(state, workId, { isDayAnchor: true }, NOW);
    expect(dayAnchorActivity(state)?.name).toBe("仕事");
    expect(state.activities.filter((a) => a.isDayAnchor)).toHaveLength(1);
  });

  it("明示的な起点がなければ名前に「起き」を含む項目を推測する", () => {
    let state = addActivity(
      emptyState(),
      { name: "ご飯を食べてから", buttonLabel: "食べた", icon: "🍚" },
      NOW,
    );
    expect(dayAnchorActivity(state)).toBeUndefined();
    state = addActivity(
      state,
      { name: "起きてから", buttonLabel: "起きた", icon: "☀️" },
      NOW,
    );
    expect(dayAnchorActivity(state)?.name).toBe("起きてから");
  });
});

describe("records", () => {
  it("記録を追加すると最終記録として取得できる", () => {
    const { state, id } = stateWithActivity();
    const t1 = new Date("2026-07-16T10:21:00.000Z");
    const t2 = new Date("2026-07-16T22:48:00.000Z");
    const { state: s1 } = addRecord(state, id, t1, NOW);
    const { state: s2 } = addRecord(s1, id, t2, NOW);

    expect(lastRecordFor(s2, id)?.recordedAt).toBe(t2.toISOString());
    expect(recordsFor(s2, id).map((r) => r.recordedAt)).toEqual([
      t2.toISOString(),
      t1.toISOString(),
    ]);
  });

  it("過去の時刻を後から記録しても最新の記録時刻が最終記録になる", () => {
    const { state, id } = stateWithActivity();
    const newer = new Date("2026-07-17T02:00:00.000Z");
    const older = new Date("2026-07-16T05:00:00.000Z");
    const { state: s1 } = addRecord(state, id, newer, NOW);
    // 記録忘れ分を後から追加
    const { state: s2 } = addRecord(s1, id, older, NOW);
    expect(lastRecordFor(s2, id)?.recordedAt).toBe(newer.toISOString());
  });

  it("記録時刻を修正できる", () => {
    const { state, id } = stateWithActivity();
    const { state: s1, record } = addRecord(state, id, NOW, NOW);
    const corrected = new Date("2026-07-17T01:30:00.000Z");
    const s2 = updateRecordTime(s1, record.id, corrected);
    expect(lastRecordFor(s2, id)?.recordedAt).toBe(corrected.toISOString());
  });

  it("記録を削除すると1つ前の記録が最終記録に戻る(Undo相当)", () => {
    const { state, id } = stateWithActivity();
    const t1 = new Date("2026-07-16T10:00:00.000Z");
    const { state: s1 } = addRecord(state, id, t1, NOW);
    const { state: s2, record } = addRecord(s1, id, NOW, NOW);
    const s3 = removeRecord(s2, record.id);
    expect(lastRecordFor(s3, id)?.recordedAt).toBe(t1.toISOString());
  });

  it("記録がない活動の最終記録は undefined", () => {
    const { state, id } = stateWithActivity();
    expect(lastRecordFor(state, id)).toBeUndefined();
  });

  it("recorded_at は ISO 8601 (UTC) で保存される", () => {
    const { state, id } = stateWithActivity();
    const local = new Date("2026-07-17T12:32:00+09:00");
    const { record } = addRecord(state, id, local, NOW);
    expect(record.recordedAt).toBe("2026-07-17T03:32:00.000Z");
  });
});
