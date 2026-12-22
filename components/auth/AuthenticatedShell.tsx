"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthProvider";
import { unreadNonMessageCount, usingMockSocial } from "@/lib/social/api";
import { useSocialStore } from "@/lib/social/useSocialStore";
import { useMessagesStore } from "@/lib/messages/useMessagesStore";
import { mockApi } from "@/lib/mock/store";
import { AppShell } from "@/components/layout/AppShell";

export function AuthenticatedShell({
  children,
  mainClassName,
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  const { profile, logout, usingMock } = useAuth();
  const router = useRouter();
  const social = useSocialStore();
  const messages = useMessagesStore();

  const unreadNotifications = useMemo(() => {
    if (!profile) return 0;
    return unreadNonMessageCount(social.notifications, profile.userId);
  }, [social.notifications, profile]);

  const unreadMessages = messages.unreadConversationIds.length;

  if (!profile) return null;

  return (
    <AppShell
      currentUser={profile}
      unreadNotifications={unreadNotifications}
      unreadMessages={unreadMessages}
      mainClassName={mainClassName}
      chrome="light"
      onLogout={async () => {
        await logout();
        if (usingMock || usingMockSocial()) mockApi.logout();
        router.push("/");
      }}
    >
      {children}
    </AppShell>
  );
}
