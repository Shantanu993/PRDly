"use client";

import { useRouter } from "next/navigation";
import { PricingPage } from "@/components/PricingPage";
import { useAuth } from "@/contexts/AuthContext";

export default function PricingRoutePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  return (
    <PricingPage
      currentTier={user?.tier || "FREE"}
      onUpgrade={
        isAuthenticated
          ? undefined
          : () => {
              router.push("/register");
            }
      }
    />
  );
}
