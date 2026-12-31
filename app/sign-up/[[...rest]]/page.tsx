import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign up",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <div className="flex flex-col items-center py-10">
      <p className="mb-4 max-w-sm rounded-lg border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-center text-sm text-violet-200">
        Your guest progress (if any) merges into your account automatically after signup —
        nothing lost.
      </p>
      <SignUp fallbackRedirectUrl="/dashboard" />
    </div>
  );
}
