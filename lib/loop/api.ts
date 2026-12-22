import type { VibeActivityCategory, VibeMoment } from "@/lib/types";
import { getMockSnapshot, mockApi } from "@/lib/mock/store";

export function listLoopVibes(): VibeMoment[] {
  void getMockSnapshot();
  return mockApi.listVibes();
}

export function getLoopVibe(vibeId: string) {
  return mockApi.getVibe(vibeId);
}

export const loopApi = {
  listVibes: listLoopVibes,
  getVibe: getLoopVibe,
  joinVibe(vibeId: string, userId: string) {
    return mockApi.joinVibe(vibeId, userId);
  },
  markHereNow(vibeId: string, userId: string) {
    return mockApi.markHereNow(vibeId, userId);
  },
  setReminder(vibeId: string, userId: string) {
    return mockApi.setVibeReminder(vibeId, userId);
  },
  postUpdate(vibeId: string, authorId: string, body: string) {
    return mockApi.postVibeUpdate(vibeId, authorId, body);
  },
  createVibe(input: {
    hostId: string;
    title: string;
    category: VibeActivityCategory;
    locationName: string;
    schoolId?: string;
    description?: string;
  }) {
    return mockApi.createVibe(input);
  },
  isJoined(vibeId: string, userId: string) {
    const vibe = mockApi.getVibe(vibeId);
    return Boolean(vibe?.attendeeIds.includes(userId));
  },
  isHereNow(vibeId: string, userId: string) {
    const vibe = mockApi.getVibe(vibeId);
    return Boolean(vibe?.hereNowIds.includes(userId));
  },
  hasReminder(vibeId: string, userId: string) {
    return Boolean(getMockSnapshot().vibeAttendance[vibeId]?.[userId]?.reminder);
  },
};
