"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, PlusCircle } from "lucide-react";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "English", "IELTS", "Programming"];
const CLASS_LEVELS = ["Class 6-8", "SSC", "HSC", "University / Adult"];

export default function PostNewTuitionPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [classLevel, setClassLevel] = useState("HSC");
  const [mode, setMode] = useState<"Online" | "Offline">("Online");
  const [location, setLocation] = useState("Zoom / Google Meet");
  const [monthlyFee, setMonthlyFee] = useState("2500");
  const [daysPerWeek, setDaysPerWeek] = useState("3");
  const [bannerImage, setBannerImage] = useState(
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800"
  );
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || Number(monthlyFee) <= 0) {
      toast.error("Please fill in all required fields properly.");
      return;
    }

    setSubmitting(true);
    try {
      await authFetch("/tuitions", {
        method: "POST",
        body: JSON.stringify({
          title,
          subject,
          classLevel,
          mode,
          location,
          monthlyFee: Number(monthlyFee),
          daysPerWeek: Number(daysPerWeek),
          bannerImage,
          description,
          tutorName: user?.name,
        }),
      });

      toast.success("Tuition posted! Waiting for Admin approval.");
      router.push("/dashboard/tutor");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create tuition");
    } finally {
      setSubmitting(false);
    }
  };

  if (user && user.role !== "tutor") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">Only Tutor accounts can post new tuitions.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/dashboard/tutor"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Tutor Dashboard
      </Link>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold flex items-center gap-2">
            <PlusCircle className="h-6 w-6 text-primary" /> Post a New Tuition Batch
          </CardTitle>
          <CardDescription>
            New posts start as <strong>Pending</strong> and appear publicly once approved by Admin.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Tuition Batch Title</Label>
              <Input
                id="title"
                placeholder="e.g. HSC Higher Math & Calculus Intensive Batch"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <select
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="classLevel">Class / Level</Label>
                <select
                  id="classLevel"
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {CLASS_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="mode">Teaching Mode</Label>
                <select
                  id="mode"
                  value={mode}
                  onChange={(e) => {
                    const val = e.target.value as "Online" | "Offline";
                    setMode(val);
                    setLocation(val === "Online" ? "Zoom / Google Meet" : "Chattogram / Dhaka");
                  }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline (Home / Batch)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Location / Online Platform</Label>
                <Input
                  id="location"
                  placeholder="e.g. Hathazari, Chattogram or Zoom"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fee">Monthly Fee (BDT ৳)</Label>
                <Input
                  id="fee"
                  type="number"
                  min={100}
                  value={monthlyFee}
                  onChange={(e) => setMonthlyFee(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="days">Days Per Week</Label>
                <Input
                  id="days"
                  type="number"
                  min={1}
                  max={7}
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner">Banner Image URL</Label>
              <Input
                id="banner"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={bannerImage}
                onChange={(e) => setBannerImage(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">Syllabus &amp; Batch Description</Label>
              <Textarea
                id="desc"
                rows={4}
                placeholder="Describe topics covered, exam preparation, batch size, and teaching style..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? "Publishing Tuition..." : "Submit Tuition for Approval"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}