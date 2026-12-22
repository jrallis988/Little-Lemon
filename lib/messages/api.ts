import type { Conversation, Message } from "@/lib/types";
import { getMockSnapshot, mockApi } from "@/lib/mock/store";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  loadMessageData,
  supabaseDeleteMessage,
  supabaseMarkConversationRead,
  supabaseSendMessage,
  supabaseStartConversation,
  type MessageData,
} from "@/lib/supabase/messages-api";

export type { MessageData };

export function usingMockMessages() {
  return !isSupabaseConfigured();
}

export function getMockMessageData(userId: string): MessageData {
  const snap = getMockSnapshot();
  const conversations = snap.conversations.filter((conversation) =>
    conversation.memberIds.includes(userId)
  );
  return {
    conversations,
    messages: snap.messages,
    unreadConversationIds: conversations
      .filter((conversation) =>
        mockApi.isConversationUnread(conversation.id, userId)
      )
      .map((conversation) => conversation.id),
    mutedIds: snap.mutedIds,
  };
}

export async function fetchMessageData(userId: string): Promise<MessageData> {
  if (usingMockMessages()) return getMockMessageData(userId);
  return loadMessageData(userId);
}

export const messageApi = {
  async startConversation(userId: string, otherUserId: string): Promise<Conversation> {
    if (usingMockMessages()) return mockApi.startConversation(userId, otherUserId);
    return supabaseStartConversation(userId, otherUserId);
  },

  async sendMessage(
    conversationId: string,
    senderId: string,
    body: string
  ): Promise<Message> {
    if (usingMockMessages()) {
      return mockApi.sendMessage(conversationId, senderId, body);
    }
    return supabaseSendMessage(conversationId, senderId, body);
  },

  async deleteMessage(messageId: string, requesterUserId: string) {
    if (usingMockMessages()) {
      mockApi.deleteMessage(messageId, requesterUserId);
      return;
    }
    await supabaseDeleteMessage(messageId, requesterUserId);
  },

  async markConversationRead(conversationId: string, userId: string) {
    if (usingMockMessages()) {
      mockApi.markConversationRead(conversationId, userId);
      return;
    }
    await supabaseMarkConversationRead(conversationId, userId);
  },

  muteUser(userId: string) {
    mockApi.muteUser(userId);
  },
};
