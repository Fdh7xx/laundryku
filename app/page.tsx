import { redirect } from 'next/navigation';

export default function Home() {
  // Middleware handles the root redirect, but as a fallback:
  redirect('/dashboard');
}
