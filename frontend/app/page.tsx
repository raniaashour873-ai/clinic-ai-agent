
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
    } else if (user?.role === "doctor") {
      router.push("/doctor");
    } else if (user?.role === "secretary") {
      router.push("/secretary");
    } else {
      router.push("/patient/chat");
    }
  }, []);

  return null;
}