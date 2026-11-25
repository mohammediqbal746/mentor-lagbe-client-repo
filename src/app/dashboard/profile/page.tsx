"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCog, Upload, Loader2, Mail, ShieldCheck } from "lucide-react";

export default function UpdateProfilePage() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
      setImage(user.image || "");
    }
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey || apiKey === "placeholder_for_now") {
      toast.error("ImgBB API key not set. Paste an image URL below or add NEXT_PUBLIC_IMGBB_API_KEY in .env.local");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success && data.data?.url) {
        setImage(data.data.url);
        toast.success("Photo uploaded! Click Save Changes to apply.");
      } else {
        toast.error("Image upload failed. Try pasting a direct image URL.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error uploading image");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !name.trim()) {
      toast.error("Full name is required.");
      return;
    }

    setSaving(true);
    try {
      await authFetch(`/users/${encodeURIComponent(user.email)}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          image: image.trim(),
        }),
      });

      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <UserCog className="h-7 w-7 text-primary" /> Update Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal details, profile photo, and contact information.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="border-b bg-muted/20">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Avatar className="h-20 w-20 border-2 border-primary/30 shadow-md">
              <AvatarImage src={image} alt={name} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {name?.slice(0, 2).toUpperCase() || "ML"}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1.5">
              <CardTitle className="text-xl">{user.name}</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {user.email}
              </CardDescription>
              <div className="flex items-center gap-2 pt-1">
                <Badge variant="secondary" className="capitalize">
                  <ShieldCheck className="h-3 w-3 mr-1 text-primary" /> {user.role}
                </Badge>
                <Badge
                  className={
                    user.plan === "pro"
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0"
                      : ""
                  }
                  variant={user.plan === "pro" ? "default" : "outline"}
                >
                  {user.plan === "pro" ? "PRO PLAN" : "FREE PLAN"}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSave} className="space-y-4">
            {/* Photo Upload + Direct URL */}
            <div className="space-y-2">
              <Label>Profile Photo</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  type="url"
                  placeholder="Paste direct image URL (https://...)"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="flex-1"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-md border bg-muted/50 hover:bg-muted text-sm font-medium cursor-pointer shrink-0 transition">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 text-primary" />
                  )}
                  {uploading ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g. +880 1856-322144"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio / Academic Background</Label>
              <Textarea
                id="bio"
                rows={4}
                placeholder="Write a short intro about your teaching experience or study goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {saving ? "Saving Changes..." : "Save Profile Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}