"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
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
  Users,
  CheckCircle2,
  XCircle,
  Phone,
  Calendar,
  ArrowLeft,
  Loader2,
} from "lucide-react";

interface TutorApplication {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote?: string;
  status: "pending" | "accepted" | "rejected";
  appliedAt: string;
}

export default function TutorApplicantsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<TutorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authFetch("/tutor/applications");
      setApplications(data || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load student applications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "tutor") {
      loadApplications();
    }
  }, [user, loadApplications]);

  const handleStatusUpdate = async (id: string, status: "accepted" | "rejected") => {
    setUpdatingId(id);
    try {
      await authFetch(`/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "accepted" ? "Application accepted!" : "Application rejected."
      );
      loadApplications();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingId(null);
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

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/tutor"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Tutor Overview
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Users className="h-7 w-7 text-primary" /> Student Applications
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review student requests, check their preferred schedules, and accept or reject enrollments.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Incoming Requests ({applications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No students have applied to your tuitions yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Info</TableHead>
                    <TableHead>Tuition Batch</TableHead>
                    <TableHead>Schedule &amp; Note</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Decision</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app) => (
                    <TableRow key={app._id}>
                      <TableCell>
                        <p className="font-semibold">{app.studentName}</p>
                        <p className="text-xs text-muted-foreground">{app.studentEmail}</p>
                        <p className="text-xs text-primary flex items-center gap-1 mt-0.5">
                          <Phone className="h-3 w-3" /> {app.studentPhone}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium max-w-[200px] truncate">{app.tuitionTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {app.subject} • ৳{app.monthlyFee}/mo
                        </p>
                      </TableCell>

                      <TableCell className="max-w-[220px]">
                        <p className="text-xs font-medium flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          {app.preferredSchedule}
                        </p>
                        {app.studentNote && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            &ldquo;{app.studentNote}&rdquo;
                          </p>
                        )}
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
                            app.status === "accepted"
                              ? "bg-emerald-600 text-white"
                              : "capitalize"
                          }
                        >
                          {app.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        {app.status === "pending" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              disabled={updatingId === app._id}
                              onClick={() => handleStatusUpdate(app._id, "accepted")}
                              className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                            >
                              {updatingId === app._id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={updatingId === app._id}
                              onClick={() => handleStatusUpdate(app._id, "rejected")}
                              className="h-8 gap-1"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground capitalize">
                            {app.status}
                          </span>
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
    </div>
  );
}