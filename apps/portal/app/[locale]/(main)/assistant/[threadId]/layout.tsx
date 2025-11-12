import { AuthGuard } from '@/modules/auth/ui/components/auth-guard';

export default async function LocaleLayout({
  children
}: {
  children: React.ReactNode;
}) {


  return (
    <AuthGuard>
      {children}
    </AuthGuard>
  );
}
