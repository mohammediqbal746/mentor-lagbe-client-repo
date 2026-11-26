"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  BookOpen,
  Clock,
  DollarSign,
  ShieldCheck,
  CreditCard,
  ArrowRight,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalTuitions: number;
  pendingTuitions: number;
  totalRevenue: number;
}

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authFetch("/stats/admin");
      setStats(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load admin statistics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadStats();
    }
  }, [user, loadStats]);

  if (user && user.role !== "admin") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">This area is strictly for Admin accounts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          Admin Control Center
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor platform activity, moderate tuition listings, manage users, and track Stripe revenue.
        </p>
      </div>

      {/* Overview Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Users
              </CardTitle>
              <Users className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold">{stats?.totalUsers || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Tuitions
              </CardTitle>
              <BookOpen className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold">{stats?.totalTuitions || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Pending Approval
              </CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold text-amber-600">
                {stats?.pendingTuitions || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold text-emerald-600">
                ${stats?.totalRevenue || 0}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Management Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col justify-between hover:border-primary/50 transition">
          <CardHeader>
            <ShieldCheck className="h-8 w-8 text-indigo-600 mb-2" />
            <CardTitle>Moderate Tuitions</CardTitle>
            <CardDescription>
              Approve or reject pending tuition posts before they go live publicly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/admin/tuitions">
              <Button className="w-full gap-1.5">
                Review Tuitions <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between hover:border-primary/50 transition">
          <CardHeader>
            <Users className="h-8 w-8 text-violet-600 mb-2" />
            <CardTitle>Manage Users</CardTitle>
            <CardDescription>
              View all registered students, tutors, and admins, or update user roles.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/admin/users">
              <Button variant="outline" className="w-full gap-1.5">
                Open User Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between hover:border-primary/50 transition">
          <CardHeader>
            <CreditCard className="h-8 w-8 text-emerald-600 mb-2" />
            <CardTitle>Payment History</CardTitle>
            <CardDescription>
              Track all Pro Tutor ($15) and Pro Student ($10) Stripe transactions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/admin/transactions">
              <Button variant="outline" className="w-full gap-1.5">
                View Transactions <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}