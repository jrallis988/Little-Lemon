"use client";

import { useSyncExternalStore } from "react";

import { getMockSnapshot, subscribeMockStore } from "@/lib/mock/store";
import { listLoopVibes } from "@/lib/loop/api";

export function useLoopStore() {
  useSyncExternalStore(subscribeMockStore, getMockSnapshot, getMockSnapshot);
  return {
    vibes: listLoopVibes(),
    attendance: getMockSnapshot().vibeAttendance,
  };
}
