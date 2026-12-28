'use client';

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ChatMessage, clearSession, Conversation, getApiError, readSessionUser, SessionUser } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ArrowLeft, ArrowUpRight, CheckCheck, CirclePlus, Flower2, LogOut, MessageCircle, MoreHorizontal, Paperclip, Search, Send, Settings2, Smile, Sparkles, UserRound, Users, Video, Volume2 } from 'lucide-react';
import Link from 'next/link';

const colors = ['bg-[#e9dbe2] text-[#795668]', 'bg-[#dfe7d9] text-[#607456]', 'bg-[#dce5e7] text-[#55747b]', 'bg-[#f1dfd3] text-[#a66e54]', 'bg-[#eee6cc] text-[#8b7844]'];
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '؟';
const clock = (date: string) => new Date(date).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });

export function ChatWorkspace({ page }: { page: 'chat' | 'profile' }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [mobileThread, setMobileThread] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [details, setDetails] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const active = conversations.find((conversation) => conversation.id === activeId) ?? null;

  useEffect(() => {
    const session = readSessionUser();
    if (!session) { router.replace('/login'); return; }
    setUser({ ...session, email: localStorage.getItem('chatapp_email') || session.email });
    if (page === 'profile') {
      void api.get<{ data: SessionUser }>(`/users/${session.id}`).then(({ data }) => {
        setUser({ ...session, ...data.data, email: data.data.email || localStorage.getItem('chatapp_email') || session.email });
      }).catch(() => undefined).finally(() => setLoading(false));
    }
    else void loadConversations();
  }, [page, router]);

  async function loadConversations() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<{ data: Conversation[] }>('/conversations');
      setConversations(response.data.data);
      setActiveId((current) => current || response.data.data[0]?.id || '');
    } catch (requestError) { setError(getApiError(requestError, 'گفتگوها دریافت نشدند.')); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (!activeId || page !== 'chat') return;
    let cancelled = false;
    void api.get<{ data: ChatMessage[] }>(`/conversations/${activeId}/messages`, { params: { limit: 100 } })
      .then((response) => { if (!cancelled) setMessages(response.data.data); })
      .catch((requestError: unknown) => { if (!cancelled) setError(getApiError(requestError, 'پیام‌ها دریافت نشدند.')); });
    return () => { cancelled = true; };
  }, [activeId, page]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages]);

  const visible = useMemo(() => conversations.filter((conversation) => {
    const match = (conversation.title || 'گفتگوی بدون نام').toLocaleLowerCase().includes(search.toLocaleLowerCase());
    return match && (tab === 'all' || false);
  }), [conversations, search, tab]);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    if (!active || !draft.trim() || sending) return;
    const body = draft.trim();
    setDraft(''); setSending(true); setError('');
    if (composerRef.current) composerRef.current.style.height = 'auto';
    try {
      const response = await api.post<{ data: ChatMessage }>(`/conversations/${active.id}/messages`, { body });
      setMessages((current) => [...current, response.data.data]);
      setConversations((current) => current.map((conversation) => conversation.id === active.id ? { ...conversation, lastMessagePreview: body, lastMessageAt: response.data.data.createdAt } : conversation));
    } catch (requestError) { setDraft(body); setError(getApiError(requestError, 'پیام فرستاده نشد.')); }
    finally { setSending(false); }
  }

  async function createConversation(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      if (!participantId.trim()) {
        setError('برای ساخت گفتگو، شناسهٔ یک عضو دیگر را وارد کن.');
        return;
      }
      const response = await api.post<{ data: Conversation }>('/conversations', { title: newTitle.trim() || null, participantIds: [participantId.trim()] });
      setConversations((current) => [response.data.data, ...current]);
      setActiveId(response.data.data.id); setMessages([]); setShowNew(false); setNewTitle(''); setMobileThread(true);
    } catch (requestError) { setError(getApiError(requestError, 'گفتگو ساخته نشد.')); }
  }

  function logout() {
    clearSession();
    router.replace('/login');
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(); }
  }

  if (!user) return <main className="grid min-h-screen place-items-center bg-paper text-sm text-muted">در حال بررسی حساب…</main>;

  return (
    <main className="flex h-dvh min-h-[560px] overflow-hidden bg-[#eeede7] p-0 text-ink sm:p-3 lg:p-5">
      <div className="mx-auto flex h-full w-full max-w-[1600px] overflow-hidden bg-[#fffefa] shadow-paper sm:rounded-xl">
        <aside className={cn('flex w-full shrink-0 flex-col border-l border-line bg-paper px-4 sm:px-5 md:w-[330px] lg:w-[355px]', mobileThread && page === 'chat' && 'hidden md:flex', page === 'profile' && 'hidden md:flex')}>
          <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line">
            <Link href="/chat" className="flex items-center gap-2.5 font-serif text-[21px] tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#dfe8da] text-moss-600"><Flower2 size={18} /></span>chatapp<span className="text-muted">.</span></Link>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setShowNew(true)} aria-label="گفتگوی تازه"><CirclePlus size={19} /></Button>
          </div>
          <Link href="/profile" className="my-4 flex items-center gap-3 rounded-lg border border-line bg-white/70 p-3 transition hover:bg-white">
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#dfe7d9] font-serif text-sm text-[#607456]">{initials(user.displayName)}<i className="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-full border-2 border-paper bg-[#83a276]" /></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{user.displayName}</span><span className="mt-1 block truncate text-[10px] text-muted-foreground">{user.email}</span></span><ArrowUpRight size={15} className="text-muted" />
          </Link>
          <div className="pb-4"><span className="font-mono text-[9px] tracking-[.16em] text-muted">YOUR SPACE</span><div className="mt-1 flex items-center justify-between"><h1 className="font-serif text-[26px] font-semibold tracking-tight">گفتگوها</h1><span className="font-mono text-[10px] text-muted">{String(conversations.length).padStart(2, '0')}</span></div></div>
          <label className="relative block"><Search size={15} className="absolute right-3 top-3 text-muted" /><Input value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 border-[#e7e6df] bg-[#fbfaf7] pr-9 text-xs" placeholder="جست‌وجوی گفتگوها" /></label>
          <div className="mt-4 flex gap-5 border-b border-line"><button onClick={() => setTab('all')} className={cn('relative pb-2.5 text-[11px]', tab === 'all' ? 'font-semibold text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-moss-600' : 'text-muted')}>همهٔ گفتگوها</button><button onClick={() => setTab('unread')} className={cn('relative pb-2.5 text-[11px]', tab === 'unread' ? 'font-semibold text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-moss-600' : 'text-muted')}>خوانده‌نشده</button></div>
          <div className="chat-scrollbar flex-1 overflow-y-auto py-3">
            <div className="mb-2 flex justify-between px-1 font-mono text-[9px] tracking-[.14em] text-muted"><span>RECENT</span><span>{visible.length}</span></div>
            {loading ? <div className="space-y-3 p-2">{[1, 2, 3].map((key) => <div key={key} className="h-[62px] animate-pulse rounded-lg bg-[#edede6]" />)}</div> : visible.map((conversation, index) => <button key={conversation.id} onClick={() => { setActiveId(conversation.id); setMobileThread(true); }} className={cn('my-1 flex w-full items-center gap-3 rounded-lg px-2.5 py-3 text-right transition hover:bg-[#efeee8]', activeId === conversation.id && 'bg-[#ebece4] hover:bg-[#e9eae2]')}>
              <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-full font-serif text-sm', colors[index % colors.length])}>{initials(conversation.title || 'گفتگو')}</span>
              <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><strong className="truncate text-xs font-semibold">{conversation.title || 'گفتگوی بدون نام'}</strong><time className="shrink-0 font-mono text-[9px] text-muted">{conversation.lastMessageAt ? clock(conversation.lastMessageAt) : ''}</time></span><span className="mt-1 block truncate text-[10px] text-muted-foreground">{conversation.lastMessagePreview || 'هنوز پیامی ردوبدل نشده'}</span></span>
            </button>)}
            {!loading && visible.length === 0 && <div className="px-3 py-8 text-center text-xs leading-6 text-muted">{error || 'هنوز گفتگویی نداری. یک گفتگوی تازه بساز.'}</div>}
          </div>
          <div className="border-t border-line py-3"><div className="flex items-center gap-2 rounded-md bg-[#eeefe8] p-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#dfe7d8] text-moss-600"><Sparkles size={14} /></span><span className="flex-1"><strong className="block font-serif text-[11px]">کمی خلوت‌تر، کمی نزدیک‌تر.</strong><small className="mt-0.5 block text-[9px] text-muted">جایی برای حرف‌های خوب.</small></span></div><div className="mt-3 flex items-center justify-between px-1"><span className="font-mono text-[8px] tracking-wider text-[#a3a499]">© CHATAPP</span><button onClick={logout} className="flex items-center gap-1.5 font-mono text-[8px] tracking-wide text-[#999b90] hover:text-red-700"><LogOut size={12} /> خروج از حساب</button></div></div>
        </aside>

        {page === 'profile' ? <section className="chat-scrollbar flex-1 overflow-y-auto bg-white px-5 py-7 sm:px-10 lg:px-16"><div className="mx-auto max-w-2xl"><span className="font-mono text-[9px] tracking-[.16em] text-muted">YOUR ACCOUNT</span><h1 className="mt-2 font-serif text-3xl font-semibold">پروفایل تو</h1><p className="mt-2 text-sm text-muted-foreground">جزئیات حساب و فضای شخصی‌ات را ببین.</p><div className="mt-8 flex items-center gap-4 rounded-xl border border-line bg-paper p-5 sm:p-7"><span className="grid h-16 w-16 place-items-center rounded-full bg-[#dfe7d9] font-serif text-2xl text-[#607456]">{initials(user.displayName)}</span><div><h2 className="font-serif text-xl font-semibold">{user.displayName}</h2><p className="mt-1 text-xs text-muted-foreground">{user.email || 'نشانی ایمیل در دسترس نیست'}</p></div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-line p-5"><span className="flex items-center gap-2 text-xs font-semibold"><UserRound size={15} className="text-moss-600" /> اطلاعات حساب</span><p className="mt-3 text-[11px] leading-6 text-muted-foreground">نام و نشانی ایمیل از حساب احراز هویت‌شده خوانده شده‌اند.</p></div><div className="rounded-xl border border-line p-5"><span className="flex items-center gap-2 text-xs font-semibold"><Settings2 size={15} className="text-moss-600" /> حریم خصوصی</span><p className="mt-3 text-[11px] leading-6 text-muted-foreground">نشست فعلی روی همین مرورگر نگه‌داری می‌شود. برای پایان دادن، از حساب خارج شو.</p></div></div><div className="mt-8 flex flex-wrap gap-3"><Button onClick={() => router.push('/chat')}><MessageCircle size={15} /> رفتن به گفتگوها</Button><Button variant="outline" onClick={logout}><LogOut size={15} /> خروج از حساب</Button></div></div></section> : <>
          <section className={cn('relative flex min-w-0 flex-1 flex-col bg-white', !mobileThread && 'hidden md:flex')}>
            {active ? <>
              <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#efeee9] px-4 sm:px-7"><div className="flex min-w-0 items-center gap-3"><Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 md:hidden" onClick={() => setMobileThread(false)} aria-label="بازگشت"><ArrowLeft size={18} /></Button><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dfe7d9] font-serif text-sm text-[#607456]">{initials(active.title || 'گفتگو')}</span><div className="min-w-0"><h2 className="truncate font-serif text-base font-semibold">{active.title || 'گفتگوی بدون نام'}</h2><span className="mt-1 block text-[10px] text-muted">{active.participantIds.length} عضو · فضای خصوصی</span></div></div><div className="flex items-center gap-1"><span className="ml-2 hidden items-center gap-1.5 font-mono text-[8px] tracking-wide text-muted sm:flex"><i className="h-1.5 w-1.5 rounded-full bg-[#83a276]" /> CONNECTED</span><Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setError('تماس صوتی در نسخهٔ بعدی اضافه می‌شود.')} aria-label="تماس صوتی"><Volume2 size={17} /></Button><Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setError('تماس تصویری در نسخهٔ بعدی اضافه می‌شود.')} aria-label="تماس تصویری"><Video size={17} /></Button><Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setDetails(!details)} aria-label="جزئیات گفتگو"><MoreHorizontal size={19} /></Button></div></header>
              <div ref={scrollRef} className="chat-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 lg:px-12"><div className="mx-auto flex min-h-full max-w-3xl flex-col"><div className="mb-7 flex items-center justify-center gap-3"><span className="h-px w-10 bg-line" /><span className="font-mono text-[8px] tracking-[.12em] text-[#aaa99e]">YOUR CONVERSATION</span><span className="h-px w-10 bg-line" /></div>{messages.length === 0 ? <div className="m-auto max-w-xs py-10 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-moss-50 text-moss-600"><Flower2 size={21} /></span><h3 className="mt-4 font-serif text-lg font-semibold">اولین حرف را تو بزن.</h3><p className="mt-2 text-xs leading-6 text-muted">این گفتگو تازه شروع شده؛ یک سلام ساده کافی است.</p></div> : <div className="mt-auto space-y-4">{messages.map((message) => { const mine = message.senderId === user.id; return <div key={message.id} className={cn('flex animate-rise-in items-end gap-2.5', mine ? 'justify-start' : 'justify-end')}><div className={cn('max-w-[82%] sm:max-w-[70%]', mine && 'order-2')}><div className={cn('rounded-2xl px-4 py-3 text-[12px] leading-6 shadow-sm', mine ? 'rounded-br-sm bg-moss-100 text-[#3f4d3a]' : 'rounded-bl-sm bg-[#f2f1ed] text-[#494b43]')}>{message.body}</div><div className={cn('mt-1 flex items-center gap-1 px-1 font-mono text-[8px] text-[#a5a69b]', mine ? 'justify-start' : 'justify-end')}><time>{clock(message.createdAt)}</time>{mine && <CheckCheck size={12} className="text-moss-600" />}</div></div><span className={cn('mb-5 grid h-7 w-7 shrink-0 place-items-center rounded-full font-serif text-[10px]', mine ? 'order-1 bg-[#dfe7d9] text-[#607456]' : 'bg-[#e9dbe2] text-[#795668]')}>{initials(mine ? user.displayName : active.title || 'گفتگو')}</span></div>; })}</div>}</div></div>
              <div className="shrink-0 px-3 pb-3 sm:px-7 sm:pb-5"><div className="mx-auto max-w-3xl">{error && <div role="alert" className="mb-2 flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800"><span>{error}</span><button onClick={() => setError('')} aria-label="بستن پیام خطا">×</button></div>}<form onSubmit={(event) => void sendMessage(event)} className="flex min-h-[58px] items-end gap-1.5 rounded-lg border border-[#e6e6de] bg-white p-2 shadow-sm transition focus-within:border-[#bdc9b7] focus-within:shadow-lift"><Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted" onClick={() => setError('ارسال فایل در نسخهٔ بعدی اضافه می‌شود.')} aria-label="پیوست"><Paperclip size={17} /></Button><textarea ref={composerRef} rows={1} value={draft} onChange={(event) => { setDraft(event.target.value); event.target.style.height = 'auto'; event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`; }} onKeyDown={onKeyDown} className="max-h-[120px] min-h-9 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-xs leading-5 outline-none placeholder:text-[#aaa99e]" placeholder={`پیامی برای ${active.title || 'این گفتگو'} بنویس…`} aria-label="متن پیام" /><Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted" onClick={() => setDraft((current) => `${current}☺`)} aria-label="افزودن شکلک"><Smile size={17} /></Button><Button type="submit" size="icon" disabled={!draft.trim() || sending} className="h-9 w-9 shrink-0" aria-label="ارسال پیام"><Send size={15} /></Button></form><div className="flex justify-between px-1 pt-2 font-mono text-[7px] tracking-wide text-[#b0b0a7]"><span>ENTER برای ارسال · SHIFT + ENTER برای خط جدید</span><span className="hidden sm:inline">PRIVATE CONVERSATION</span></div></div></div>
            </> : <div className="grid flex-1 place-items-center px-5 text-center"><div><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-moss-50 text-moss-600"><MessageCircle size={22} /></span><h2 className="mt-4 font-serif text-xl font-semibold">هنوز گفتگویی نداری.</h2><p className="mt-2 text-xs text-muted">یک فضای تازه بساز تا شروع کنیم.</p><Button className="mt-5" onClick={() => setShowNew(true)}><CirclePlus size={15} /> گفتگوی تازه</Button>{error && <p className="mt-4 max-w-sm text-xs text-red-700">{error}</p>}</div></div>}
          </section>
          {details && active && <aside className="absolute bottom-0 left-0 top-0 z-20 w-[280px] border-r border-line bg-paper p-5 shadow-lift md:static md:z-auto md:shadow-none"><div className="flex items-center justify-between"><span className="font-mono text-[9px] tracking-widest text-muted">CONVERSATION</span><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetails(false)}>×</Button></div><div className="py-8 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dfe7d9] font-serif text-xl text-[#607456]">{initials(active.title || 'گفتگو')}</span><h3 className="mt-3 font-serif text-lg font-semibold">{active.title || 'گفتگوی بدون نام'}</h3><p className="mt-1 text-[10px] text-muted">{active.participantIds.length} عضو</p></div><div className="border-t border-line py-4"><span className="font-mono text-[8px] tracking-widest text-muted">ABOUT</span><p className="mt-2 text-xs leading-6">فضایی کوچک برای حرف‌های خوب و آدم‌های نزدیک.</p></div><div className="border-t border-line py-4"><span className="font-mono text-[8px] tracking-widest text-muted">MEMBERS</span><div className="mt-3 flex items-center gap-2 text-xs"><Users size={15} className="text-moss-600" />{active.participantIds.length} نفر در این گفتگو</div></div></aside>}
        </>}
      </div>
      {showNew && <div className="fixed inset-0 z-30 grid place-items-center bg-ink/35 p-4 backdrop-blur-sm" onClick={() => setShowNew(false)}><form onSubmit={(event) => void createConversation(event)} onClick={(event) => event.stopPropagation()} className="w-full max-w-md animate-rise-in rounded-xl border border-line bg-white p-6 shadow-lift"><div className="flex items-start justify-between"><div><span className="font-mono text-[9px] tracking-widest text-moss-600">A FRESH PAGE</span><h2 className="mt-1 font-serif text-2xl font-semibold">گفتگوی تازه</h2><p className="mt-2 text-xs text-muted">برای شروع، شناسهٔ کاربر دیگر را وارد کن.</p></div><Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowNew(false)}>×</Button></div><label className="mt-6 block space-y-2"><span className="text-xs font-medium">عنوان گفتگو</span><Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="مثلاً دورهمی جمعه" maxLength={200} /></label><label className="mt-4 block space-y-2"><span className="text-xs font-medium">شناسهٔ عضو دیگر</span><Input autoFocus value={participantId} onChange={(event) => setParticipantId(event.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" required /></label>{error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}<div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setShowNew(false)}>بی‌خیال</Button><Button type="submit"><CirclePlus size={15} /> ساخت گفتگو</Button></div></form></div>}
    </main>
  );
}