import React, { useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  Send,
  Image,
  Paperclip,
  Mic,
  Square,
  Smile,
  FileText,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types';
import { ExcelToolbar } from '../components/ExcelToolbar';

const EMOJIS = ['🤝', '👍', '✅', '💰', '📦', '🚚', '📞', '⭐', '🙏', '🔥', '📋', '💙'];

export const ChatPage: React.FC = () => {
  const { db, updateDb, t, user, isOwner, toast } = useApp();
  const [selectedThreadId, setSelectedThreadId] = useState<string>('thread-owner-m1');
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [recording, setRecording] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const imgRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // STRICT PRIVACY: A merchant sees ONLY threads they participate in!
  const visibleThreads = useMemo(() => {
    const map = new Map<string, ChatMessage[]>();
    db.messages.forEach((m) => {
      const canSee =
        isOwner ||
        m.participants.includes(user?.id || '') ||
        (user?.merchantId ? m.participants.includes(user.merchantId) : false);
      if (!canSee) return;
      const arr = map.get(m.threadId) || [];
      arr.push(m);
      map.set(m.threadId, arr);
    });
    return Array.from(map.entries()).map(([threadId, msgs]) => ({
      threadId,
      msgs,
      last: msgs[msgs.length - 1]
    }));
  }, [db.messages, isOwner, user]);

  const activeMsgs = useMemo(() => {
    const found = visibleThreads.find((x) => x.threadId === selectedThreadId);
    if (found) return found.msgs;
    return visibleThreads[0]?.msgs || [];
  }, [selectedThreadId, visibleThreads]);

  const activeThread = visibleThreads.find((x) => x.threadId === selectedThreadId) || visibleThreads[0];

  const startNewChatWithMerchant = (merchantId: string, merchantName: string) => {
    const tid = `thread-${user?.id}-${merchantId}`;
    if (!db.messages.some((m) => m.threadId === tid)) {
      const seedMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        threadId: tid,
        participants: [user?.id || 'owner-1', merchantId],
        senderId: user?.id || 'owner-1',
        senderName: user?.name || 'User',
        senderRole: user?.role || 'owner',
        text: t(`بدء محادثة خاصة وآمنة مع ${merchantName}`, `Started private chat with ${merchantName}`),
        type: 'text',
        createdAt: new Date().toISOString()
      };
      updateDb((prev) => ({ ...prev, messages: [...prev.messages, seedMsg] }));
    }
    setSelectedThreadId(tid);
  };

  const pushMessage = (partial: Omit<ChatMessage, 'id' | 'threadId' | 'participants' | 'senderId' | 'senderName' | 'senderRole' | 'createdAt'>) => {
    if (!activeThread) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      threadId: activeThread.threadId,
      participants: activeThread.last.participants,
      senderId: user?.id || 'owner-1',
      senderName: user?.name || 'User',
      senderRole: user?.role || 'owner',
      createdAt: new Date().toISOString(),
      ...partial
    };
    updateDb((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    pushMessage({ text: text.trim(), type: 'text' });
    setText('');
    setShowEmojis(false);
  };

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'file') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pushMessage({
        text: type === 'image' ? t('صورة مرفقة', 'Attached image') : file.name,
        type,
        attachmentName: file.name,
        attachmentDataUrl: typeof reader.result === 'string' ? reader.result : undefined
      });
      toast(t('تم إرسال المرفق وحفظه في قاعدة البيانات', 'Attachment sent & saved'), 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleShareArticle = () => {
    const title = window.prompt(
      t('اكتب عنوان المقال أو التنبيه لمشاركته:', 'Enter article / notice text to share:'),
      t('تنبيه هام: يرجى مراجعة مواعيد السداد والاحتفاظ بالفواتير الرسمية.', 'Important notice: please review payment schedules and keep official invoices.')
    );
    if (!title) return;
    pushMessage({ text: title, type: 'article', attachmentName: t('مقال / تنبيه مؤتمن', 'Mo’taman Notice') });
    toast(t('تمت مشاركة المقال/التنبيه في المحادثة', 'Article/notice shared in chat'), 'success');
  };

  const toggleVoiceRecord = async () => {
    if (recording && mediaRecRef.current) {
      mediaRecRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          pushMessage({
            text: t('رسالة صوتية', 'Voice message'),
            type: 'voice',
            attachmentDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
            durationSec: 5
          });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      rec.start();
      mediaRecRef.current = rec;
      setRecording(true);
    } catch {
      // Fallback simulated voice note if mic unavailable
      pushMessage({
        text: t('🎤 تسجيل صوتي محفوظ (وضع بدون ميكروفون)', '🎤 Saved voice memo (demo)'),
        type: 'voice',
        durationSec: 4
      });
      toast(t('تم حفظ رسالة صوتية تجريبية', 'Saved demo voice note'), 'info');
    }
  };

  const exportRows = activeMsgs.map((m) => ({
    Sender: m.senderName,
    Type: m.type,
    Message: m.text,
    Attachment: m.attachmentName || '',
    Date: m.createdAt
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-motaman-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-emerald-600" />
            {t('المحادثات الداخلية الآمنة', 'Private In-App Chat')}
          </h1>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            {t(
              'خصوصية كاملة: لا يرى أي تاجر محادثات أو تعاملات تاجر آخر.',
              'Strict privacy: merchants can never view another merchant’s chats.'
            )}
          </p>
        </div>
        <ExcelToolbar fileName="motaman-chat-log" rows={exportRows} />
      </div>

      {/* Start chat quick selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {db.merchants.map((m) => (
          <button
            key={m.id}
            onClick={() => startNewChatWithMerchant(m.id, m.name)}
            className="shrink-0 rounded-full bg-white border border-motaman-200 px-3 py-1.5 text-xs font-bold text-motaman-800 hover:bg-motaman-50"
          >
            + {m.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[460px]">
        {/* Threads Sidebar */}
        <div className="lg:col-span-4 motaman-card p-3 space-y-2 overflow-y-auto max-h-[500px]">
          <h2 className="text-xs font-black text-motaman-700 px-2">
            {t(`المحادثات المتاحة (${visibleThreads.length})`, `Your Threads (${visibleThreads.length})`)}
          </h2>
          {visibleThreads.map((th) => (
            <button
              key={th.threadId}
              onClick={() => setSelectedThreadId(th.threadId)}
              className={`w-full text-start rounded-2xl p-3 border transition-all ${
                activeThread?.threadId === th.threadId
                  ? 'bg-motaman-600 text-white border-motaman-600 shadow'
                  : 'bg-motaman-50/60 border-motaman-100 text-motaman-900 hover:bg-motaman-100/70'
              }`}
            >
              <p className="text-xs font-black truncate">{th.last.senderName}</p>
              <p className="text-[11px] opacity-80 truncate mt-0.5">{th.last.text}</p>
            </button>
          ))}
        </div>

        {/* Active Conversation */}
        <div className="lg:col-span-8 motaman-card flex flex-col overflow-hidden max-h-[540px]">
          <div className="px-4 py-3 border-b border-motaman-100 bg-motaman-50/60 flex items-center justify-between">
            <p className="text-sm font-black text-motaman-900">
              {activeThread ? activeThread.last.senderName : t('اختر محادثة', 'Select a chat')}
            </p>
            <button
              onClick={handleShareArticle}
              className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 text-[11px] font-bold hover:bg-amber-100"
            >
              <FileText className="w-3.5 h-3.5" />
              {t('مشاركة مقال / تنبيه', 'Share Article / Notice')}
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-2.5 bg-gradient-to-b from-white to-motaman-50/30">
            {activeMsgs.map((m) => {
              const mine = m.senderId === user?.id;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                      m.type === 'article'
                        ? 'bg-amber-50 border border-amber-300 text-amber-950'
                        : mine
                        ? 'bg-motaman-600 text-white'
                        : 'bg-white border border-motaman-200 text-slate-800'
                    }`}
                  >
                    <p className="font-black text-[10px] opacity-80 mb-0.5">{m.senderName}</p>
                    {m.type === 'image' && m.attachmentDataUrl && (
                      <img src={m.attachmentDataUrl} alt={m.attachmentName} className="rounded-xl max-h-48 mb-1.5" />
                    )}
                    {m.type === 'voice' && m.attachmentDataUrl && (
                      <audio controls src={m.attachmentDataUrl} className="max-w-full mb-1" />
                    )}
                    <p className="leading-relaxed font-semibold">{m.text}</p>
                    {m.type === 'file' && m.attachmentDataUrl && (
                      <a href={m.attachmentDataUrl} download={m.attachmentName} className="underline text-[11px] block mt-1">
                        📎 {m.attachmentName}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {showEmojis && (
            <div className="px-4 py-2 border-t border-motaman-100 bg-motaman-50 flex flex-wrap gap-2">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setText((prev) => `${prev}${em}`)}
                  className="text-xl hover:scale-125 transition-transform"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSendText} className="p-3 border-t border-motaman-100 bg-white flex items-center gap-2">
            <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleAttach(e, 'image')} />
            <input ref={fileRef} type="file" className="hidden" onChange={(e) => handleAttach(e, 'file')} />
            <button type="button" onClick={() => setShowEmojis(!showEmojis)} className="w-9 h-9 rounded-full bg-motaman-50 text-motaman-700 flex items-center justify-center shrink-0">
              <Smile className="w-4.5 h-4.5" />
            </button>
            <button type="button" onClick={() => imgRef.current?.click()} className="w-9 h-9 rounded-full bg-motaman-50 text-motaman-700 flex items-center justify-center shrink-0">
              <Image className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="w-9 h-9 rounded-full bg-motaman-50 text-motaman-700 flex items-center justify-center shrink-0">
              <Paperclip className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleVoiceRecord}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                recording ? 'bg-rose-600 text-white animate-pulse' : 'bg-motaman-50 text-motaman-700'
              }`}
              title={t('تسجيل صوتي', 'Record voice')}
            >
              {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              className="motaman-input flex-1 py-2"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('اكتب رسالة...', 'Write a message...')}
            />
            <button type="submit" className="w-10 h-10 rounded-full bg-motaman-600 text-white flex items-center justify-center shrink-0 shadow hover:bg-motaman-700">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
