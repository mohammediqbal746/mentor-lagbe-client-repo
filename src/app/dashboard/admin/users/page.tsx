"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Search, ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";

interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "student" | "tutor" | "admin";
  plan?: "free" | "pro";
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authFetch("/users");
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser?.role === "admin") {
      loadUsers();
    }
  }, [currentUser, loadUsers]);

  const handleRoleChange = async (
    targetUser: ManagedUser,
    newRole: "student" | "tutor" | "admin"
  ) => {
    if (targetUser.role === newRole) return;
    if (targetUser.email === currentUser?.email) {
      toast.error("You cannot change your own admin role.");
      return;
    }

    setUpdatingId(targetUser._id);
    try {
      await authFetch(`/users/role/${targetUser._id}`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      toast.success(`${targetUser.name}'s role updated to ${newRole}`);
      loadUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  };

  if (currentUser && currentUser.role !== "admin") {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-muted-foreground">Only Admin accounts can manage users.</p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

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
          <Users className="h-7 w-7 text-primary" /> Manage Users
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all registered members and promote or update user roles across the platform.
        </p>
      </div>

      {/* Search & Role Filter */}
      <Card className="p-4 bg-muted/20">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="student">Students</option>
            <option value="tutor">Tutors</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Registered Users ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No matching users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Current Role</TableHead>
                    <TableHead className="text-right">Change Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border">
                            <AvatarImage src={u.image} alt={u.name} />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                              {u.name?.slice(0, 2).toUpperCase() || "ML"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={u.plan === "pro" ? "default" : "outline"}
                          className={
                            u.plan === "pro"
                              ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0"
                              : "uppercase text-[11px]"
                          }
                        >
                          {u.plan === "pro" ? "PRO" : "FREE"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={u.role === "admin" ? "default" : "secondary"}
                          className={
                            u.role === "admin"
                              ? "bg-indigo-600 text-white capitalize"
                              : "capitalize"
                          }
                        >
                          {u.role === "admin" && (
                            <ShieldCheck className="h-3 w-3 mr-1 inline" />
                          )}
                          {u.role}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        {u.email === currentUser?.email ? (
                          <span className="text-xs text-muted-foreground italic">
                            Current Session
                          </span>
                        ) : updatingId === u._id ? (
                          <Loader2 className="h-4 w-4 animate-spin inline text-primary" />
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {u.role !== "student" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => handleRoleChange(u, "student")}
                              >
                                Student
                              </Button>
                            )}
                            {u.role !== "tutor" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => handleRoleChange(u, "tutor")}
                              >
                                Tutor
                              </Button>
                            )}
                            {u.role !== "admin" && (
                              <Button
                                size="sm"
                                className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                                onClick={() => handleRoleChange(u, "admin")}
                              >
                                Make Admin
                              </Button>
                            )}
                          </div>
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