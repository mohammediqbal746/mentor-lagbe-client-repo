"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { API_URL, authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { TuitionItem } from "@/components/TuitionCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Globe,
  MapPin,
  User,
  Bookmark,
  BookmarkCheck,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

export default function TuitionDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const id = params?.id as string;

  const [tuition, setTuition] = useState<TuitionItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Application Form States
  const [studentPhone, setStudentPhone] = useState("");
  const [preferredSchedule, setPreferredSchedule] = useState("Evening (6 PM - 8 PM)");
  const [studentNote, setStudentNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const isBookmarked = user?.bookmarks?.includes(id) || false;

  useEffect(() => {
    if (!id) return;
    const fetchDetails = async () => {
      try {
        const res = await fetch(`${API_URL}/tuitions/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setTuition(data);
      } catch (err) {
        console.error(err);
        toast.error("Tuition not found");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleBookmark = async () => {
    if (!user) {
      toast.error("Please sign in as a student to save tuitions.");
      router.push("/sign-in");
      return;
    }
    if (user.role !== "student") {
      toast.error("Only students can bookmark tuitions.");
      return;
    }

    setBookmarkLoading(true);
    try {
      const res = await authFetch(`/student/bookmarks/${id}`, { method: "POST" });
      toast.success(res.message);
      await refreshUser();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update bookmark");
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in first to apply.");
      router.push("/sign-in");
      return;
    }
    if (!studentPhone.trim() || !preferredSchedule.trim()) {
      toast.error("Please enter your phone number and preferred schedule.");
      return;
    }
    if (!tuition) return;

    setSubmitting(true);
    try {
      await authFetch("/applications", {
        method: "POST",
        body: JSON.stringify({
          tuitionId: tuition._id,
          tuitionTitle: tuition.title,
          subject: tuition.subject,
          monthlyFee: tuition.monthlyFee,
          tutorEmail: tuition.tutorEmail,
          studentName: user.name,
          studentPhone,
          preferredSchedule,
          studentNote,
        }),
      });

      toast.success("Application submitted successfully!");
      setStudentPhone("");
      setStudentNote("");
      router.push("/dashboard/student");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-8 w-36" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!tuition) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Tuition Not Found</h2>
        <Link href="/tuitions">
          <Button>Back to Browse Tuitions</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <Link
        href="/tuitions"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to All Tuitions
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Tuition Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative rounded-2xl overflow-hidden border shadow-md">
            <img
              src={
                tuition.bannerImage ||
                "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900"
              }
              alt={tuition.title}
              className="w-full h-64 md:h-80 object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge className="bg-indigo-600 text-white">{tuition.subject}</Badge>
              <Badge variant="secondary" className="bg-background/90">
                {tuition.classLevel}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {tuition.title}
              </h1>
              <p className="text-muted-foreground mt-1 flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Taught by <span className="font-semibold text-foreground">{tuition.tutorName}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
              </p>
            </div>

            {user?.role === "student" && (
              <Button
                variant={isBookmarked ? "default" : "outline"}
                onClick={handleBookmark}
                disabled={bookmarkLoading}
                className="gap-2 shrink-0"
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" /> Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" /> Save Tuition
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Key Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4 bg-muted/20">
              <p className="text-xs text-muted-foreground">Monthly Fee</p>
              <p className="text-lg font-extrabold text-primary mt-0.5">
                ৳{tuition.monthlyFee.toLocaleString()}
              </p>
            </Card>
            <Card className="p-4 bg-muted/20">
              <p className="text-xs text-muted-foreground">Schedule</p>
              <p className="text-sm font-bold mt-1 flex items-center gap-1">
                <Calendar className="h-4 w-4 text-primary" /> {tuition.daysPerWeek} days/week
              </p>
            </Card>
            <Card className="p-4 bg-muted/20">
              <p className="text-xs text-muted-foreground">Mode</p>
              <p className="text-sm font-bold mt-1 flex items-center gap-1">
                {tuition.mode === "Online" ? (
                  <Globe className="h-4 w-4 text-emerald-500" />
                ) : (
                  <MapPin className="h-4 w-4 text-amber-500" />
                )}
                {tuition.mode}
              </p>
            </Card>
            <Card className="p-4 bg-muted/20">
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="text-sm font-bold mt-1 truncate" title={tuition.location}>
                {tuition.location}
              </p>
            </Card>
          </div>

          {/* Description */}
          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" /> About This Tuition Batch
            </h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {tuition.description}
            </p>
          </Card>
        </div>

        {/* Right: Apply / Booking Form */}
        <Card className="sticky top-24 shadow-lg border-indigo-200/60 dark:border-indigo-900/60">
          <CardHeader>
            <CardTitle className="text-xl">Apply for This Batch</CardTitle>
            <CardDescription>
              Send your preferred schedule directly to {tuition.tutorName}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!user ? (
              <div className="space-y-4 text-center py-4">
                <p className="text-sm text-muted-foreground">
                  Sign in as a <strong>Student</strong> to apply or bookmark this tuition.
                </p>
                <Link href="/sign-in">
                  <Button className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                    Sign In to Apply
                  </Button>
                </Link>
              </div>
            ) : user.role !== "student" ? (
              <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground text-center space-y-2">
                <CheckCircle2 className="h-6 w-6 mx-auto text-primary" />
                <p>
                  You are signed in as a <strong className="capitalize">{user.role}</strong>. Only
                  Student accounts can submit tuition applications.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Your Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="e.g. 018XXXXXXXX"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="schedule">Preferred Schedule</Label>
                  <Input
                    id="schedule"
                    type="text"
                    placeholder="e.g. Evening (6 PM - 8 PM)"
                    value={preferredSchedule}
                    onChange={(e) => setPreferredSchedule(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="note">Short Note (Optional)</Label>
                  <Textarea
                    id="note"
                    rows={3}
                    placeholder="Mention your class, school/college, or goals..."
                    value={studentNote}
                    onChange={(e) => setStudentNote(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white"
                >
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}