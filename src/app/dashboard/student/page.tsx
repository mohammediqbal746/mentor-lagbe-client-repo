"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import TuitionCard, { TuitionItem } from "@/components/TuitionCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  CheckCircle2,
  Clock,
  Bookmark,
  Trash2,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface ApplicationItem {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  preferredSchedule: string;
  status: "pending" | "accepted" | "rejected";
  appliedAt: string;
}

interface StudentStats {
  totalApplied: number;
  acceptedApps: number;
  pendingApps: number;
  plan: string;
  totalBookmarks: number;
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [bookmarks, setBookmarks] = useState<TuitionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsData, appsData, bookmarksData] = await Promise.all([
        authFetch("/stats/student"),
        authFetch("/student/applications"),
        authFetch("/student/bookmarks"),
      ]);
      setStats(statsData);
      setApplications(appsData || []);
      setBookmarks(bookmarksData || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "student") {
      loadData();
    }
  }, [user, loadData]);

  const handleCancelApp = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this pending application?")) return;
    try {
      await authFetch(`/applications/${id}`, { method: "DELETE" });
      toast.success("Application cancelled");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel");
    }
  };

  if (user && user.role !== "student") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">This page is only for Student accounts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your tuition applications, saved batches, and plan status.
          </p>
        </div>
        {user?.plan !== "pro" && (
          <Link href="/pricing">
            <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white gap-1.5">
              <Sparkles className="h-4 w-4" /> Upgrade to Pro ($10)
            </Button>
          </Link>
        )}
      </div>

      {/* Overview Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Applied
              </CardTitle>
              <FileText className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold">{stats?.totalApplied || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Accepted
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold text-emerald-600">
                {stats?.acceptedApps || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Pending
              </CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold text-amber-600">
                {stats?.pendingApps || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Saved Tuitions
              </CardTitle>
              <Bookmark className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold">
                {stats?.totalBookmarks || 0}
                {user?.plan !== "pro" && (
                  <span className="text-xs font-normal text-muted-foreground"> / 5</span>
                )}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs: My Applications & Saved Tuitions */}
      <Tabs defaultValue="applications" className="space-y-4">
        <TabsList>
          <TabsTrigger value="applications">
            My Applications ({applications.length})
          </TabsTrigger>
          <TabsTrigger value="bookmarks">
            Saved Tuitions ({bookmarks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">My Tuition Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <p className="text-muted-foreground">You haven&apos;t applied to any tuition yet.</p>
                  <Link href="/tuitions">
                    <Button variant="outline">Browse Tuitions</Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tuition Title</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Schedule</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((app) => (
                        <TableRow key={app._id}>
                          <TableCell className="font-medium">
                            <Link
                              href={`/tuitions/${app.tuitionId}`}
                              className="hover:text-primary inline-flex items-center gap-1"
                            >
                              {app.tuitionTitle} <ExternalLink className="h-3 w-3" />
                            </Link>
                          </TableCell>
                          <TableCell>{app.subject}</TableCell>
                          <TableCell>৳{app.monthlyFee}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {app.preferredSchedule}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                app.status === "accepted"
                                  ? "default"
                                  : app.status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                              }
                              className={
                                app.status === "accepted" ? "bg-emerald-600 text-white" : "capitalize"
                              }
                            >
                              {app.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {app.status === "pending" ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleCancelApp(app._id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" /> Cancel
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookmarks">
          {bookmarks.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <p className="text-muted-foreground">No saved tuitions yet.</p>
              <Link href="/tuitions">
                <Button variant="outline">Explore &amp; Save Tuitions</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookmarks.map((item) => (
                <TuitionCard key={item._id} tuition={item} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}