import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import { api } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { Conversation } from "@/types/models";
import { formatDateTime } from "@/utils/format";

export function MessagesPage() {
  const { user, refreshSession } = useAuth();
  const { locale, t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const selectedId = searchParams.get("conversation");

  useEffect(() => {
    api.conversations
      .list()
      .then((res) => {
        setConversations(res.conversations);
        if (!selectedId && res.conversations[0]) {
          setSearchParams({ conversation: String(res.conversations[0].id) }, { replace: true });
        }
      })
      .catch(console.error)
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    api.conversations
      .get(selectedId)
      .then((res) => {
        setActiveConversation(res.conversation);
        setConversations((prev) =>
          prev.map((c) => (c.id === res.conversation.id ? { ...c, unread_count: 0 } : c))
        );
        refreshSession();
      })
      .catch(console.error);
  }, [selectedId, refreshSession]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !body.trim()) return;
    setSending(true);
    try {
      const res = await api.conversations.sendMessage(activeConversation.id, body.trim());
      setActiveConversation((prev) =>
        prev ? { ...prev, messages: [...(prev.messages || []), res.message] } : prev
      );
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                last_message: {
                  id: res.message.id,
                  sender_id: res.message.sender_id,
                  body: res.message.body,
                  created_at: res.message.created_at,
                },
              }
            : c
        )
      );
      setBody("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900">{t("messages.title")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("messages.subtitle")}</p>

      <div className="mt-6 grid min-h-[540px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:grid-cols-12">
        {/* Conversation List */}
        <aside className="border-b border-slate-200 md:col-span-4 md:border-r md:border-b-0">
          <div className="border-b border-slate-100 px-4 py-3 text-xs font-bold tracking-wide text-slate-500">
            {t("messages.threadsCount", { count: conversations.length })}
          </div>

          {loadingList ? (
            <div className="p-4 text-sm text-slate-400">{t("messages.loading")}</div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              <MessageSquare className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2">{t("messages.empty")}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {conversations.map((conv) => {
                const isActive = String(conv.id) === selectedId;
                const counterpart =
                  user?.role === "employer" ? conv.seeker.full_name : conv.facility.name;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSearchParams({ conversation: String(conv.id) })}
                    className={`w-full px-4 py-3.5 text-left transition ${
                      isActive ? "bg-emerald-50" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {counterpart}
                      </span>
                      {conv.unread_count > 0 && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                    {conv.job_posting && (
                      <div className="mt-0.5 truncate text-xs font-medium text-emerald-700">
                        {conv.job_posting.title}
                      </div>
                    )}
                    {conv.last_message && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {conv.last_message.body}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Active Thread */}
        <section className="flex flex-col md:col-span-8">
          {activeConversation ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                <div>
                  <div className="font-bold text-slate-900">
                    {user?.role === "employer"
                      ? activeConversation.seeker.full_name
                      : activeConversation.facility.name}
                  </div>
                  {activeConversation.job_posting && (
                    <div className="text-xs text-slate-600">
                      {activeConversation.job_posting.title}
                    </div>
                  )}
                </div>
                {activeConversation.application_status && (
                  <StatusBadge status={activeConversation.application_status} />
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {activeConversation.messages?.map((msg) => {
                  const mine = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm ${
                          mine
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-800"
                        }`}
                      >
                        <div
                          className={`mb-1 text-[11px] font-semibold ${
                            mine ? "text-emerald-100" : "text-slate-500"
                          }`}
                        >
                          {msg.sender_name} • {formatDateTime(msg.created_at, locale)}
                        </div>
                        <p className="whitespace-pre-line leading-relaxed">{msg.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="flex gap-2 border-t border-slate-200 bg-white p-4"
              >
                <input
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t("messages.placeholder")}
                  className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !body.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {t("messages.send")}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10 text-sm text-slate-400">
              {t("messages.selectPrompt")}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
