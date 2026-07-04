export type ProctoringViolationType =
  | "tab_switch"
  | "window_blur"
  | "fullscreen_exit"
  | "copy_paste"
  | "no_face"
  | "multiple_faces"
  | "looking_away";

export interface ProctoringViolation {
  type: ProctoringViolationType;
  timestamp: number;
  count: number;
}

export interface ProctoringState {
  violations: ProctoringViolation[];
  isFullscreen: boolean;
  faceDetected: boolean;
  multipleFaces: boolean;
  totalViolationCount: number;
}
