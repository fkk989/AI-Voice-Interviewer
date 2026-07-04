export interface GetMySessionsInput {
  candidateId: string;
  page: number;
  limit: number;
  status?: string;
}

export const PROCTORING_TYPES = [
  "tab_switch",
  "window_blur",
  "fullscreen_exit",
  "copy_paste",
  "no_face",
  "multiple_faces",
  "looking_away",
];
