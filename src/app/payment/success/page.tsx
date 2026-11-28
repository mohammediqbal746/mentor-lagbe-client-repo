"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, Sparkles, XCircle } from "lucide-react";

interface VerifiedPayment {
  planName: string;
  amount: number;
  transactionId: string;
  userEmail: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [verifying, setVerifying] = useState(true);
  const [payment, setPayment] = useState<VerifiedPayment | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const hasVerifiedRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    if (!sessionId) {
      setErrorMsg("Missing Stripe session ID.");
      setVerifying(false);
      return;
    }

    if (!user || hasVerifiedRef.current) return;
    hasVerifiedRef.current = true;

    const verifyPayment = async () => {
      try {
        const res = await authFetch("/payments/verify", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });

        if (res?.success) {
          setPayment(res.payment);
          await refreshUser();
          toast.success("Congratulations! Your account is now upgraded to Pro.");
        } else {
          setErrorMsg(res?.message || "Could not verify payment.");
        }
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Payment verification failed");
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [sessionId, user, authLoading, refreshUser]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-xl text-center">
        {verifying ? (
          <CardContent className="py-16 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <h2 className="text-xl font-bold">Verifying Your Stripe Payment...</h2>
            <p className="text-sm text-muted-foreground">
              Please wait a moment while we activate your Pro membership.
            </p>
          </CardContent>
        ) : errorMsg ? (
          <>
            <CardHeader>
              <XCircle className="h-14 w-14 text-destructive mx-auto mb-2" />
              <CardTitle className="text-2xl font-extrabold">Verification Issue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{errorMsg}</p>
            </CardContent>
            <CardFooter className="justify-center">
              <Link href="/pricing">
                <Button>Return to Pricing</Button>
              </Link>
            </CardFooter>
          </>
        ) : (
          <>
            <CardHeader className="space-y-2">
              <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              </div>
              <Badge className="w-fit mx-auto bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                <Sparkles className="h-3 w-3 mr-1" /> PRO MEMBERSHIP ACTIVATED
              </Badge>
              <CardTitle className="text-2xl font-extrabold pt-1">
                Payment Successful!
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 text-sm">
              <p className="text-muted-foreground">
                Thank you for upgrading! Your MentorLagbe account now has full Pro privileges.
              </p>

              {payment && (
                <div className="rounded-xl border bg-muted/30 p-4 text-left space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan:</span>
                    <span className="font-semibold">{payment.planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-bold text-emerald-600">${payment.amount} USD</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">Transaction ID:</span>
                    <span className="font-mono text-xs truncate">{payment.transactionId}</span>
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col sm:flex-row gap-2 justify-center">
              <Link href={user ? `/dashboard/${user.role}` : "/"} className="w-full sm:w-auto">
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                  Go to My Dashboard
                </Button>
              </Link>
              <Link href="/tuitions" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  Browse Tuitions
                </Button>
              </Link>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}