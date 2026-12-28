'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Flower2, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react';
import { api, getApiError, saveSession, SessionUser } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const signup = mode === 'signup';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) {
        const { data } = await api.post('/auth/register', { displayName, email, password });
        saveSession(data.accessToken, data.refreshToken, data.user);
      } else {
        const { data } = await api.post('/auth/login', { email, password });
        saveSession(data.accessToken, data.refreshToken, data.user as SessionUser | undefined);
      }
      router.replace('/chat');
    } catch (requestError) {
      setError(getApiError(requestError, signup ? 'ساخت حساب انجام نشد.' : 'ورود انجام نشد.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-paper px-5 py-10 text-ink lg:grid-cols-[1.08fr_.92fr] lg:px-0 lg:py-0">
      <div className="auth-grain pointer-events-none absolute inset-0 opacity-30" />
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#273126] px-14 py-12 text-[#f7f6f2] lg:flex xl:px-20">
        <div className="absolute -left-40 top-20 h-[520px] w-[520px] rounded-full border border-white/10" />
        <div className="absolute -left-20 top-40 h-[360px] w-[360px] rounded-full border border-white/10" />
        <div className="absolute bottom-32 right-16 h-52 w-52 rounded-full bg-[#788a67]/20 blur-3xl" />
        <Link href="/" className="relative z-10 flex w-fit items-center gap-3 font-serif text-2xl tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#e0e8d8] text-[#536a4d]"><Flower2 size={20} /></span>chatapp<span className="text-white/45">.</span></Link>
        <div className="relative z-10 max-w-xl pb-8">
          <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[.16em] text-white/65"><Sparkles size={13} /> A QUIETER KIND OF CONNECTION</span>
          <h1 className="font-serif text-5xl leading-[1.12] tracking-tight xl:text-6xl">Good things happen<br />when we <em className="font-medium text-[#b9c9ae]">slow down.</em></h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">A considered little corner of the internet, made for the conversations you want to remember.</p>
          <div className="mt-12 flex items-center gap-3"><div className="flex -space-x-2"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#273126] bg-[#dcc8bd] font-serif text-xs text-[#745f52]">M</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#273126] bg-[#d8e0d1] font-serif text-xs text-[#52694d]">L</span><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#273126] bg-[#ddd7e5] font-serif text-xs text-[#685d78]">N</span></div><span className="text-xs text-white/55">for your people, and your people only</span></div>
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[.12em] text-white/35"><span>© CHATAPP · MADE WITH CARE</span><span>LESS NOISE, MORE MEANING</span></div>
      </section>

      <section className="relative z-10 flex min-h-[calc(100vh-5rem)] items-center justify-center lg:min-h-screen lg:px-10">
        <div className="w-full max-w-[420px] animate-rise-in">
          <Link href="/" className="mb-8 flex w-fit items-center gap-2 text-xs text-muted-foreground transition hover:text-ink"><ArrowLeft size={15} /> بازگشت به خانه</Link>
          <div className="mb-7 flex items-center gap-3 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-full bg-moss-100 text-moss-600"><Flower2 size={20} /></span><span className="font-serif text-xl">chatapp.</span></div>
          <Card className="border-[#e9e8e1] bg-white/90 shadow-lift backdrop-blur-sm">
            <CardHeader className="space-y-2 pb-5 pt-8 sm:px-8">
              <span className="font-mono text-[9px] tracking-[.18em] text-moss-600">{signup ? 'A FRESH PAGE' : 'WELCOME BACK'}</span>
              <CardTitle className="text-[30px] tracking-tight">{signup ? 'جای شما اینجا خالی بود.' : 'خوش برگشتی.'}</CardTitle>
              <CardDescription className="text-[13px] leading-6">{signup ? 'حساب خودت را بساز و آدم‌های مهم زندگی‌ات را نزدیک نگه دار.' : 'گفت‌وگوهای خوب منتظر ادامهٔ تو هستند.'}</CardDescription>
            </CardHeader>
            <CardContent className="pb-8 sm:px-8">
              <form className="space-y-4" onSubmit={submit}>
                {signup && <label className="block space-y-1.5"><span className="text-xs font-medium">نام نمایشی</span><span className="relative block"><UserRound className="absolute right-3 top-3 h-4 w-4 text-muted" /><Input autoComplete="name" className="pr-10" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="مثلاً الکس مورگان" minLength={3} maxLength={30} required /></span></label>}
                <label className="block space-y-1.5"><span className="text-xs font-medium">نشانی ایمیل</span><span className="relative block"><Mail className="absolute right-3 top-3 h-4 w-4 text-muted" /><Input type="email" autoComplete="email" className="pr-10" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></span></label>
                <label className="block space-y-1.5"><span className="text-xs font-medium">گذرواژه</span><span className="relative block"><LockKeyhole className="absolute right-3 top-3 h-4 w-4 text-muted" /><Input type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} className="pl-10 pr-10" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="حداقل ۸ نویسه" minLength={8} required /><button type="button" className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded text-muted hover:bg-paper hover:text-ink" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'پنهان کردن گذرواژه' : 'نمایش گذرواژه'}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></span></label>
                {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</p>}
                <Button className="mt-2 h-11 w-full" size="lg" disabled={busy}>{busy ? 'کمی صبر کن…' : signup ? 'ساخت حساب و ادامه' : 'ورود به حساب'}<ArrowLeft size={16} /></Button>
              </form>
              <p className="mt-6 text-center text-xs text-muted-foreground">{signup ? 'از قبل حساب داری؟' : 'تازه به اینجا رسیدی؟'} <Link href={signup ? '/login' : '/signup'} className="font-semibold text-moss-700 underline-offset-4 hover:underline">{signup ? 'وارد شو' : 'حساب بساز'}</Link></p>
            </CardContent>
          </Card>
          <p className="mt-5 text-center font-mono text-[9px] tracking-widest text-[#b3b3a9]">PRIVATE BY DESIGN · HERE BY CHOICE</p>
        </div>
      </section>
    </main>
  );
}