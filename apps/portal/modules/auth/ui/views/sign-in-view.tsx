"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { useTranslations } from '@workspace/i18n';
import { AlertCircle, RefreshCw, Mail } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth/use-auth';

export const SignInView = () => {
  const t = useTranslations("portal.auth");
  const auth = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Get the error from our custom auth hook
  const authError = auth.error;

  // Function to handle page refresh for retry
  const handleRetry = () => {
    setIsRefreshing(true);
    // Force a page reload to retry authentication
    window.location.reload();
  };

  // Determine error type for better UX
  const getErrorType = (error: string) => {
    const lowerError = error.toLowerCase();
    if (lowerError.includes('network') || lowerError.includes('connectivity') || lowerError.includes('fetch')) {
      return 'network';
    }
    if (lowerError.includes('expired') || lowerError.includes('session')) {
      return 'expired';
    }
    if (lowerError.includes('invalid') || lowerError.includes('malformed')) {
      return 'invalid';
    }
    return 'general';
  };

  return (
    <Card className="w-full max-w-md text-center bg-white shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl text-black">{t("sign_in_required")}</CardTitle>
        <CardDescription className="text-gray-600">
          {t("access_to_portal")}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {authError && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 text-sm bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <div className="font-semibold text-red-800 mb-1">
                  {t("authentication_failed")}
                </div>
                <div className="text-red-700 mb-2">
                  {authError}
                </div>

                {/* Conditional actions based on error type */}
                {(() => {
                  const errorType = getErrorType(authError);

                  if (errorType === 'network') {
                    return (
                      <Button
                        onClick={handleRetry}
                        disabled={isRefreshing}
                        size="sm"
                        className="mt-2"
                      >
                        {isRefreshing ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            {t("retrying")}
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2" />
                            {t("retry_connection")}
                          </>
                        )}
                      </Button>
                    );
                  }

                  if (errorType === 'expired') {
                    return (
                      <div className="text-red-600 text-xs mt-1">
                        {t("request_new_link")}
                      </div>
                    );
                  }

                  if (errorType === 'invalid') {
                    return (
                      <div className="text-red-600 text-xs mt-1">
                        {t("link_corrupted")}
                      </div>
                    );
                  }

                  return null;
                })()}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="text-center text-sm text-gray-600">
            {t("need_valid_token")}
          </div>

          <div className="flex items-center justify-center space-x-2 text-sm text-blue-600">
            <Mail className="w-4 h-4" />
            <span>{t("need_access")}</span>
          </div>

          <div className="text-center text-sm text-gray-600">
            {t("contact_for_credentials")} <a
              href="mailto:support@kommunalnet.at"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              kommunalnet.at
            </a>
          </div>
        </div>
      </CardContent>

    </Card>
  );
}
