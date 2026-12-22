import type { Conversation, Message } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

export type MessageData = {
  conversations: Conversation[];
  messages: Message[];
  unreadConversationIds: string[];
  mutedIds: string[];
};

function requireClient() {
  const client = createClient();
  if (!client) throw new Error("Supabase is not configured.");
  return client;
}

export async function loadMessageData(userId: string): Promise<MessageData> {
  const supabase = requireClient();
  const { data: memberships, error: memberError } = await supabase
    .from("conversation_members")
    .select("conversation_id, last_read_at, muted")
    .eq("user_id", userId);
  if (memberError) throw new Error(memberError.message);

  const conversationIds = (memberships || []).map(
    (row: { conversation_id: string }) => row.conversation_id
  );
  if (!conversationIds.length) {
    return {
      conversations: [],
      messages: [],
      unreadConversationIds: [],
      mutedIds: [],
    };
  }

  const [conversationsRes, membersRes, messagesRes] = await Promise.all([
    supabase.from("conversations").select("*").in("id", conversationIds),
    supabase
      .from("conversation_members")
      .select("conversation_id, user_id, last_read_at, muted")
      .in("conversation_id", conversationIds),
    supabase
      .from("messages")
      .select("*")
      .in("conversation_id", conversationIds)
      .order("created_at", { ascending: true }),
  ]);
  if (conversationsRes.error) throw new Error(conversationsRes.error.message);
  if (membersRes.error) throw new Error(membersRes.error.message);
  if (messagesRes.error) throw new Error(messagesRes.error.message);

  const membersByConversation = new Map<string, string[]>();
  (membersRes.data || []).forEach(
    (row: { conversation_id: string; user_id: string }) => {
      const list = membersByConversation.get(row.conversation_id) || [];
      list.push(row.user_id);
      membersByConversation.set(row.conversation_id, list);
    }
  );

  const lastReadByConversation = new Map(
    (memberships || []).map(
      (row: { conversation_id: string; last_read_at: string | null }) => [
        row.conversation_id,
        row.last_read_at,
      ]
    )
  );

  const messages: Message[] = (messagesRes.data || []).map(
    (row: {
      id: string;
      conversation_id: string;
      sender_id: string;
      body: string;
      created_at: string;
      read_at: string | null;
    }) => ({
      id: row.id,
      conversationId: row.conversation_id,
      senderId: row.sender_id,
      body: row.body,
      createdAt: row.created_at,
      readAt: row.read_at || undefined,
    })
  );

  const conversations: Conversation[] = (conversationsRes.data || [])
    .map(
      (row: {
        id: string;
        created_at: string;
        updated_at: string;
        last_message_preview: string | null;
      }) => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        lastMessagePreview: row.last_message_preview || undefined,
        memberIds: membersByConversation.get(row.id) || [],
      })
    )
    .sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

  const unreadConversationIds = conversations
    .filter((conversation) => {
      const lastRead = lastReadByConversation.get(conversation.id);
      return messages.some(
        (message) =>
          message.conversationId === conversation.id &&
          message.senderId !== userId &&
          (!lastRead || message.createdAt > lastRead)
      );
    })
    .map((conversation) => conversation.id);

  return {
    conversations,
    messages,
    unreadConversationIds,
    mutedIds: [],
  };
}

export async function supabaseStartConversation(
  userId: string,
  otherUserId: string
): Promise<Conversation> {
  const existing = await loadMessageData(userId);
  const found = existing.conversations.find(
    (conversation) =>
      conversation.memberIds.includes(userId) &&
      conversation.memberIds.includes(otherUserId)
  );
  if (found) return found;

  const supabase = requireClient();
  const now = new Date().toISOString();
  const { data: conversation, error } = await supabase
    .from("conversations")
    .insert({
      created_at: now,
      updated_at: now,
      last_message_preview: "",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  const { error: memberError } = await supabase.from("conversation_members").insert([
    { conversation_id: conversation.id, user_id: userId, last_read_at: now },
    { conversation_id: conversation.id, user_id: otherUserId },
  ]);
  if (memberError) throw new Error(memberError.message);

  return {
    id: conversation.id,
    createdAt: conversation.created_at,
    updatedAt: conversation.updated_at,
    lastMessagePreview: conversation.last_message_preview || undefined,
    memberIds: [userId, otherUserId],
  };
}

export async function supabaseSendMessage(
  conversationId: string,
  senderId: string,
  body: string
) {
  const supabase = requireClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      body,
      created_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  await supabase
    .from("conversations")
    .update({ updated_at: now, last_message_preview: body })
    .eq("id", conversationId);
  await supabase
    .from("conversation_members")
    .update({ last_read_at: now })
    .eq("conversation_id", conversationId)
    .eq("user_id", senderId);

  const { data: members } = await supabase
    .from("conversation_members")
    .select("user_id")
    .eq("conversation_id", conversationId);
  const otherIds = (members || [])
    .map((row: { user_id: string }) => row.user_id)
    .filter((id: string) => id !== senderId);

  const { data: sender } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("user_id", senderId)
    .maybeSingle();

  if (otherIds.length) {
    await supabase.from("notifications").insert(
      otherIds.map((userId: string) => ({
        user_id: userId,
        type: "message",
        title: "New message",
        body: `${sender?.display_name || "Someone"}: ${body.slice(0, 80)}`,
        href: `/messages/${conversationId}`,
        actor_id: senderId,
        read: false,
      }))
    );
  }

  return {
    id: data.id,
    conversationId,
    senderId,
    body,
    createdAt: data.created_at,
  } satisfies Message;
}

export async function supabaseDeleteMessage(
  messageId: string,
  requesterUserId: string
) {
  const supabase = requireClient();
  const { error } = await supabase
    .from("messages")
    .delete()
    .eq("id", messageId)
    .eq("sender_id", requesterUserId);
  if (error) throw new Error(error.message);
}

export async function supabaseMarkConversationRead(
  conversationId: string,
  userId: string
) {
  const supabase = requireClient();
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("conversation_members")
    .update({ last_read_at: now })
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);

  await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("href", `/messages/${conversationId}`)
    .eq("read", false);
}
