"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCard, DollarSign, ArrowLeft, CheckCircle2, Receipt } from "lucide-react";

interface PaymentRecord {
  _id: string;
  userEmail: string;
  userName?: string;
  planName?: string;
  role?: string;
  amount: number;
  transactionId?: string;
  sessionId?: string;
  status?: string;
  createdAt?: string;
}

export default function AdminTransactionsPage() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authFetch("/admin/transactions");
      setPayments(Array.isArray(data) ? data : data.payments || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load payment transactions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadPayments();
    }
  }, [user, loadPayments]);

  if (currentUserCheck(user)) {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">Only Admin accounts can view transactions.</p>
      </div>
    );
  }

  const totalRevenue = payments.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Admin Overview
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <CreditCard className="h-7 w-7 text-primary" /> Stripe Transactions
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete history of Pro Tutor ($15) and Pro Student ($10) subscription payments.
          </p>
        </div>

        <Card className="px-5 py-3 bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> Total Collected Revenue
          </p>
          <p className="text-2xl font-extrabold text-emerald-600">${totalRevenue}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" /> Payment Records ({payments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No Stripe transactions recorded yet. Once users upgrade to Pro, payments will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Transaction / Session ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((pay) => (
                    <TableRow key={pay._id}>
                      <TableCell>
                        <p className="font-semibold text-sm">{pay.userName || "Pro Member"}</p>
                        <p className="text-xs text-muted-foreground">{pay.userEmail}</p>
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {pay.planName || (pay.amount === 15 ? "Pro Tutor" : "Pro Student")}
                        </Badge>
                      </TableCell>

                      <TableCell className="font-bold text-emerald-600">
                        ${pay.amount}
                      </TableCell>

                      <TableCell className="font-mono text-xs text-muted-foreground max-w-[180px] truncate">
                        {pay.transactionId || pay.sessionId || pay._id}
                      </TableCell>

                      <TableCell>
                        <Badge className="bg-emerald-600 text-white gap-1">
                          <CheckCircle2 className="h-3 w-3" /> {pay.status || "Paid"}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right text-xs text-muted-foreground">
                        {pay.createdAt
                          ? new Date(pay.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function currentUserCheck(user: { role?: string } | null) {
  return Boolean(user && user.role !== "admin");
}