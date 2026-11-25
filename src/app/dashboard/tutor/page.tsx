"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { TuitionItem } from "@/components/TuitionCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  BookOpen,
  CheckCircle2,
  Users,
  PlusCircle,
  Pencil,
  Trash2,
  Sparkles,
  Power,
  X,
  Loader2,
} from "lucide-react";

interface TutorStats {
  totalPosted: number;
  approvedTuitions: number;
  totalApplicants: number;
  plan: string;
}

export default function TutorDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<TutorStats | null>(null);
  const [tuitions, setTuitions] = useState<TuitionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [editingTuition, setEditingTuition] = useState<TuitionItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsData, tuitionsData] = await Promise.all([
        authFetch("/stats/tutor"),
        authFetch("/tutor/tuitions"),
      ]);
      setStats(statsData);
      setTuitions(tuitionsData || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tutor dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "tutor") {
      loadData();
    }
  }, [user, loadData]);

  const handleToggleActive = async (item: TuitionItem) => {
    try {
      const nextStatus = !item.isActive;
      await authFetch(`/tuitions/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });
      toast.success(nextStatus ? "Tuition marked as Active" : "Tuition marked as Closed");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tuition post?")) return;
    try {
      await authFetch(`/tuitions/${id}`, { method: "DELETE" });
      toast.success("Tuition deleted successfully");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete tuition");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTuition) return;

    setSavingEdit(true);
    try {
      await authFetch(`/tuitions/${editingTuition._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editingTuition.title,
          monthlyFee: Number(editingTuition.monthlyFee),
          daysPerWeek: Number(editingTuition.daysPerWeek),
          location: editingTuition.location,
          description: editingTuition.description,
        }),
      });
      toast.success("Tuition updated successfully!");
      setEditingTuition(null);
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update tuition");
    } finally {
      setSavingEdit(false);
    }
  };

  if (user && user.role !== "tutor") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">This page is only for Tutor accounts.</p>
      </div>
    );
  }

  const freeLimitReached = user?.plan !== "pro" && tuitions.length >= 2;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Tutor Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your tuition batches, check approval status, and review applicants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.plan !== "pro" && (
            <Link href="/pricing">
              <Button variant="outline" className="gap-1.5 border-indigo-300 dark:border-indigo-800">
                <Sparkles className="h-4 w-4 text-primary" /> Upgrade to Pro ($15)
              </Button>
            </Link>
          )}
          <Link href="/dashboard/tutor/post">
            <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white gap-1.5">
              <PlusCircle className="h-4 w-4" /> Post New Tuition
            </Button>
          </Link>
        </div>
      </div>

      {/* Free Plan Limit Banner */}
      {freeLimitReached && (
        <Card className="p-4 border-amber-400/60 bg-amber-50/60 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm">
            <p className="font-bold text-amber-800 dark:text-amber-300">
              Free Plan Limit Reached (2 / 2 Tuitions Posted)
            </p>
            <p className="text-muted-foreground">
              Upgrade to Pro Tutor ($15 one-time) to post unlimited tuition batches and get a verified badge.
            </p>
          </div>
          <Link href="/pricing">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white shrink-0">
              Upgrade Now
            </Button>
          </Link>
        </Card>
      )}

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Posted Tuitions
              </CardTitle>
              <BookOpen className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold">
                {stats?.totalPosted || 0}
                {user?.plan !== "pro" && (
                  <span className="text-xs font-normal text-muted-foreground"> / 2 (Free)</span>
                )}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Active &amp; Approved
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-extrabold text-emerald-600">
                {stats?.approvedTuitions || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Applicants
              </CardTitle>
              <Users className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <p className="text-2xl font-extrabold">{stats?.totalApplicants || 0}</p>
              <Link href="/dashboard/tutor/applicants" className="text-xs text-primary hover:underline">
                View All →
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      {/* My Tuitions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Posted Tuitions ({tuitions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {tuitions.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-muted-foreground">You haven&apos;t posted any tuition batch yet.</p>
              <Link href="/dashboard/tutor/post">
                <Button>Post Your First Tuition</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Subject / Class</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Approval</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tuitions.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="font-medium max-w-[220px] truncate">
                        {item.title}
                      </TableCell>
                      <TableCell className="text-xs">
                        <span className="font-semibold">{item.subject}</span> • {item.classLevel}
                      </TableCell>
                      <TableCell>৳{item.monthlyFee}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.approvalStatus === "approved"
                              ? "default"
                              : item.approvalStatus === "rejected"
                              ? "destructive"
                              : "secondary"
                          }
                          className={
                            item.approvalStatus === "approved"
                              ? "bg-emerald-600 text-white"
                              : "capitalize"
                          }
                        >
                          {item.approvalStatus || "pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleActive(item)}
                          className={`h-7 text-xs gap-1 ${
                            item.isActive
                              ? "text-emerald-600 border-emerald-300"
                              : "text-muted-foreground"
                          }`}
                        >
                          <Power className="h-3 w-3" />
                          {item.isActive ? "Active" : "Closed"}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setEditingTuition(item)}
                          title="Edit Tuition"
                        >
                          <Pencil className="h-4 w-4 text-indigo-600" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(item._id)}
                          title="Delete Tuition"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Tuition Modal */}
      {editingTuition && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-lg shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Edit Tuition Details</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setEditingTuition(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <form onSubmit={handleEditSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Tuition Title</Label>
                  <Input
                    value={editingTuition.title}
                    onChange={(e) =>
                      setEditingTuition({ ...editingTuition, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Monthly Fee (BDT)</Label>
                    <Input
                      type="number"
                      value={editingTuition.monthlyFee}
                      onChange={(e) =>
                        setEditingTuition({
                          ...editingTuition,
                          monthlyFee: Number(e.target.value),
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Days / Week</Label>
                    <Input
                      type="number"
                      min={1}
                      max={7}
                      value={editingTuition.daysPerWeek}
                      onChange={(e) =>
                        setEditingTuition({
                          ...editingTuition,
                          daysPerWeek: Number(e.target.value),
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Location / Platform</Label>
                  <Input
                    value={editingTuition.location}
                    onChange={(e) =>
                      setEditingTuition({ ...editingTuition, location: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea
                    rows={3}
                    value={editingTuition.description}
                    onChange={(e) =>
                      setEditingTuition({ ...editingTuition, description: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingTuition(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={savingEdit}>
                    {savingEdit && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}