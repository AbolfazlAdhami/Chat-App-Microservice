import { AuthForm } from '@/components/auth-form';

export const metadata = { title: 'ساخت حساب — ChatApp' };

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}