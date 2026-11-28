"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft } from "lucide-react";

export default function PaymentCancelPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-xl text-center">
        <CardHeader className="space-y-2">
          <div className="h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center mx-auto">
            <XCircle className="h-10 w-10 text-amber-600" />
          </div>
          <CardTitle className="text-2xl font-extrabold">Payment Cancelled</CardTitle>
        </CardHeader>

        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            No worries! Your Stripe checkout was cancelled and no charges were made to your card.
          </p>
          <p>You can upgrade to MentorLagbe Pro anytime from the Pricing page.</p>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link href="/pricing" className="w-full sm:w-auto">
            <Button className="w-full gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back to Pricing
            </Button>
          </Link>
          <Link href={user ? `/dashboard/${user.role}` : "/"} className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              Go to Dashboard
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}