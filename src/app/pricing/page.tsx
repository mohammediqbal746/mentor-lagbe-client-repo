"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, ShieldCheck, Crown, Loader2, ArrowRight } from "lucide-react";

export default function PricingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleCheckout = async (targetRole: "student" | "tutor") => {
    if (!user) {
      toast.error("Please sign in first to upgrade your plan.");
      router.push("/sign-in");
      return;
    }

    if (user.role === "admin") {
      toast.error("Admin accounts already have full platform access.");
      return;
    }

    if (user.role !== targetRole) {
      toast.error(
        `You are signed in as a ${user.role}. Please select the Pro ${
          user.role === "tutor" ? "Tutor" : "Student"
        } plan.`
      );
      return;
    }

    if (user.plan === "pro") {
      toast.success("You are already on the Pro Plan!");
      return;
    }

    setLoadingPlan(targetRole);
    try {
      const data = await authFetch("/create-checkout-session", {
        method: "POST",
      });

      if (data?.url) {
        window.location.href = data.url;
      } else {
        toast.error("Could not start Stripe Checkout session.");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to initiate payment");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-0 px-3 py-1">
          <Sparkles className="h-3.5 w-3.5 mr-1.5 inline" /> Simple One-Time Upgrade
        </Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          Unlock Full{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            MentorLagbe Pro
          </span>{" "}
          Access
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Start free forever, or upgrade once via Stripe to remove limits, earn verified badges, and get priority matching.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* 1. Free Starter Plan */}
        <Card className="flex flex-col justify-between border-border/80">
          <div>
            <CardHeader>
              <Badge variant="outline" className="w-fit mb-2">
                Starter
              </Badge>
              <CardTitle className="text-2xl">Free Plan</CardTitle>
              <CardDescription>Essential tools for getting started on MentorLagbe.</CardDescription>
              <div className="pt-4">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-sm text-muted-foreground"> / forever</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Browse &amp; search all approved tuitions</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Apply to tuition batches (Students)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Post up to 2 tuition batches (Tutors)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Basic student &amp; tutor dashboard</span>
              </div>
            </CardContent>
          </div>

          <CardFooter>
            <Link href={user ? `/dashboard/${user.role}` : "/sign-up"} className="w-full">
              <Button variant="outline" className="w-full">
                {user ? "Go to Dashboard" : "Get Started Free"}
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* 2. Pro Student Plan ($10) */}
        <Card className="flex flex-col justify-between border-indigo-300 dark:border-indigo-800 shadow-lg relative">
          <div>
            <CardHeader>
              <Badge className="w-fit mb-2 bg-indigo-600 text-white">For Learners</Badge>
              <CardTitle className="text-2xl flex items-center gap-2">
                Pro Student Plan
              </CardTitle>
              <CardDescription>Priority booking &amp; unlimited saved tutors.</CardDescription>
              <div className="pt-4">
                <span className="text-4xl font-extrabold">$10</span>
                <span className="text-sm text-muted-foreground"> / one-time</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Unlimited tuition bookmarks &amp; wishlist</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Priority application badge for tutors</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Direct phone &amp; schedule fast-track</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Lifetime Pro Student profile status</span>
              </div>
            </CardContent>
          </div>

          <CardFooter>
            {user?.role === "student" && user?.plan === "pro" ? (
              <Button disabled className="w-full bg-emerald-600 text-white">
                <ShieldCheck className="mr-2 h-4 w-4" /> Active Pro Student
              </Button>
            ) : (
              <Button
                onClick={() => handleCheckout("student")}
                disabled={loadingPlan === "student"}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {loadingPlan === "student" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                {loadingPlan === "student" ? "Redirecting to Stripe..." : "Upgrade Student ($10)"}
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* 3. Pro Tutor Plan ($15) */}
        <Card className="flex flex-col justify-between border-2 border-violet-500 shadow-xl shadow-indigo-500/10 relative">
          <div className="absolute -top-3 right-5">
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow">
              <Crown className="h-3 w-3 mr-1 inline" /> Most Popular
            </Badge>
          </div>

          <div>
            <CardHeader>
              <Badge className="w-fit mb-2 bg-violet-600 text-white">For Educators</Badge>
              <CardTitle className="text-2xl">Pro Tutor Plan</CardTitle>
              <CardDescription>Scale your batches with unlimited posts &amp; trust.</CardDescription>
              <div className="pt-4">
                <span className="text-4xl font-extrabold">$15</span>
                <span className="text-sm text-muted-foreground"> / one-time</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-violet-600 shrink-0" />
                <span>
                  <strong>Unlimited</strong> tuition batch postings
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-violet-600 shrink-0" />
                <span>Verified Pro Tutor badge on all listings</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-violet-600 shrink-0" />
                <span>Higher visibility in search &amp; featured rows</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-violet-600 shrink-0" />
                <span>Lifetime Pro Tutor membership</span>
              </div>
            </CardContent>
          </div>

          <CardFooter>
            {user?.role === "tutor" && user?.plan === "pro" ? (
              <Button disabled className="w-full bg-emerald-600 text-white">
                <ShieldCheck className="mr-2 h-4 w-4" /> Active Pro Tutor
              </Button>
            ) : (
              <Button
                onClick={() => handleCheckout("tutor")}
                disabled={loadingPlan === "tutor"}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white"
              >
                {loadingPlan === "tutor" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {loadingPlan === "tutor" ? "Redirecting to Stripe..." : "Upgrade Tutor ($15)"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}