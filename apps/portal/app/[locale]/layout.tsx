import { AuthGuard } from '@/modules/auth/ui/components/auth-guard';
import {NextIntlClientProvider} from '@workspace/i18n';
import {routing} from '@workspace/i18n/routing';
import {notFound} from 'next/navigation';
import { AssistantLayout } from '@/modules/main/assistant/layout/assistant-layout';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  // Validate that the incoming locale is valid
  if (!routing.locales.includes(locale as 'en' | 'de')) {
    notFound();
  }

  return (
    <NextIntlClientProvider locale={locale}>
      <AuthGuard>
            <AssistantLayout>
            {children}
            </AssistantLayout>
        </AuthGuard>
    </NextIntlClientProvider>
  );
}
