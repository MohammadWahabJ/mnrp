"use client"


import { AuthLayout } from "@workspace/ui/components/auth-layout"


export const OnboardingGuard = ({ children }: { children: React.ReactNode }) => {

    //TODO: Check if user has completed onboarding



    //TODO: If user has not completed onboarding, redirect to onboarding page

    return (
        <>
            {children}
        </>
    )
}
