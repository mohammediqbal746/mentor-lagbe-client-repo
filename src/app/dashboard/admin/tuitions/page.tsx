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
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  ArrowLeft,
  Loader2,
  ExternalLink,
} from "lucide-react";

export default function AdminTuitionsPage() {
  const { user } = useAuth();
  const [tuitions, setTuitions] = useState<TuitionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const loadTuitions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authFetch("/admin/tuitions");
      setTuitions(Array.isArray(data) ? data : data.tuitions || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tuitions for moderation");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadTuitions();
    }
  }, [user, loadTuitions]);

  const handleApproval = async (id: string, approvalStatus: "approved" | "rejected") => {
    setActionId(id);
    try {
      await authFetch(`/tuitions/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ approvalStatus }),
      });
      toast.success(`Tuition ${approvalStatus}!`);
      loadTuitions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this tuition post?")) return;
    setActionId(id);
    try {
      await authFetch(`/tuitions/${id}`, { method: "DELETE" });
      toast.success("Tuition deleted");
      loadTuitions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setActionId(null);
    }
  };

  if (user && user.role !== "admin") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">Only Admin accounts can moderate tuitions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Admin Overview
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" /> Moderate Tuitions
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve pending batches so students can browse and apply, or reject policy-violating posts.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Tuition Submissions ({tuitions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : tuitions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No tuition submissions found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Tutor</TableHead>
                    <TableHead>Subject &amp; Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Moderation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tuitions.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="font-medium max-w-[230px]">
                        <Link
                          href={`/tuitions/${item._id}`}
                          className="hover:text-primary inline-flex items-center gap-1 truncate"
                        >
                          {item.title} <ExternalLink className="h-3 w-3 shrink-0" />
                        </Link>
                      </TableCell>

                      <TableCell>
                        <p className="text-sm font-medium">{item.tutorName}</p>
                        <p className="text-xs text-muted-foreground">{item.tutorEmail}</p>
                      </TableCell>

                      <TableCell className="text-xs">
                        <span className="font-semibold">{item.subject}</span> • ৳{item.monthlyFee}
                      </TableCell>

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

                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {item.approvalStatus !== "approved" && (
                            <Button
                              size="sm"
                              disabled={actionId === item._id}
                              onClick={() => handleApproval(item._id, "approved")}
                              className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                            >
                              {actionId === item._id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Approve
                            </Button>
                          )}

                          {item.approvalStatus !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={actionId === item._id}
                              onClick={() => handleApproval(item._id, "rejected")}
                              className="h-8 text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 gap-1"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </Button>
                          )}

                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={actionId === item._id}
                            onClick={() => handleDelete(item._id)}
                            title="Delete Tuition"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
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