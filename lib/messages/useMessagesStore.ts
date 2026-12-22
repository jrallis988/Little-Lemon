"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/lib/auth/AuthProvider";
import { getMockSnapshot, subscribeMockStore } from "@/lib/mock/store";
import {
  fetchMessageData,
  getMockMessageData,
  usingMockMessages,
  type MessageData,
} from "@/lib/messages/api";

const emptyMessages: MessageData = {
  conversations: [],
  messages: [],
  unreadConversationIds: [],
  mutedIds: [],
};

export function useMessagesStore() {
  const { user, usingMock } = useAuth();
  const mockSnap = useSyncExternalStore(
    subscribeMockStore,
    getMockSnapshot,
    getMockSnapshot
  );

  const [remote, setRemote] = useState<MessageData>(emptyMessages);
  const [loading, setLoading] = useState(!usingMockMessages());
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const refresh = useCallback(async () => {
    if (usingMockMessages() || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMessageData(user.id);
      setRemote(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh, version]);

  const bump = useCallback(() => setVersion((value) => value + 1), []);

  if (usingMock || usingMockMessages()) {
    void mockSnap;
    const data = user ? getMockMessageData(user.id) : emptyMessages;
    return {
      ...data,
      loading: false,
      error: null as string | null,
      refresh: async () => undefined,
      mutate: bump,
    };
  }

  return {
    ...remote,
    loading,
    error,
    refresh,
    mutate: bump,
  };
}
