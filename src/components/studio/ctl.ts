import type { BgItem, Engine, FgInfo, ViewMode } from "@/lib/engine";
import type { DeepPartial, Settings } from "@/lib/types";
import type { PresetDTO } from "../CommunityLooks";

export interface ExportState {
  running: boolean;
  progress: number;
  url: string | null;
  ext: string;
  error: string;
}

export interface Ctl {
  engine: Engine | null;
  fg: FgInfo | null;
  busy: string;
  loadFg: (f: File) => Promise<void>;
  useDemo: () => void;
  bgItems: BgItem[];
  activeBgId: string | null;
  addBg: (files: File[]) => Promise<void>;
  removeBg: (id: string) => void;
  selectBg: (id: string) => void;
  musicName: string | null;
  loadMusic: (f: File) => Promise<void>;
  clearMusic: () => void;
  autoDetect: () => void;
  detectMsg: string;
  picking: boolean;
  setPicking: (b: boolean) => void;
  trim: [number, number];
  setTrim: (t: [number, number]) => void;
  duration: number;
  view: ViewMode;
  setView: (v: ViewMode) => void;
  notify: (m: string) => void;
  applyTpl: (patch: DeepPartial<Settings> | Settings, label?: string) => void;
  applyPreset: (p: PresetDTO) => void;
  exportState: ExportState;
  startExport: (o: { fps: number; bitrate: number }) => void;
  cancelExport: () => void;
  snapshot: () => void;
  publish: (d: { name: string; author: string; emoji: string; category: string }) => Promise<boolean>;
  refreshKey: number;
}

export interface PanelProps {
  s: Settings;
  update: (fn: (d: Settings) => void) => void;
  ctl: Ctl;
}
