'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  useEffect(() => {
    router.replace(localStorage.getItem('chatapp_access_token') ? '/chat' : '/login');
  }, [router]);
  return <main className="grid min-h-screen place-items-center bg-paper text-muted">در حال آماده‌سازی فضای گفت‌وگو…</main>;
}
