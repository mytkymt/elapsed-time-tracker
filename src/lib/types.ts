export interface Activity {
  id: string;
  name: string;
  buttonLabel: string;
  icon: string;
  sortOrder: number;
  /** 秒単位の表示を有効にするか(デフォルト無効) */
  showSeconds: boolean;
  /** 経過超過とみなす分数。null なら無効 */
  thresholdMinutes: number | null;
  /** しきい値超過時にブラウザ通知を出すか(補助機能) */
  notifyEnabled: boolean;
  /** 「きょうの現在地」(1日の帯)の起点にするか。全体で1つだけ */
  isDayAnchor: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimeRecord {
  id: string;
  activityId: string;
  /** 記録時刻(ISO 8601 / UTC)。表示時に端末タイムゾーンへ変換する */
  recordedAt: string;
  createdAt: string;
}

export interface TrackerState {
  version: 1;
  /** 初回テンプレート選択を終えたか */
  initialized: boolean;
  activities: Activity[];
  records: TimeRecord[];
}

export interface ActivityInput {
  name: string;
  buttonLabel: string;
  icon: string;
  showSeconds?: boolean;
  thresholdMinutes?: number | null;
  notifyEnabled?: boolean;
  isDayAnchor?: boolean;
}
