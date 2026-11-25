"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/api";
import TuitionCard, { TuitionItem } from "@/components/TuitionCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, RotateCcw, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

const SUBJECTS = ["All", "Mathematics", "Physics", "Chemistry", "English", "IELTS", "Programming"];
const CLASS_LEVELS = ["All", "Class 6-8", "SSC", "HSC", "University / Adult"];
const MODES = ["All", "Online", "Offline"];

function BrowseTuitionsContent() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "All");
  const [classLevel, setClassLevel] = useState("All");
  const [mode, setMode] = useState("All");
  const [page, setPage] = useState(1);

  const [tuitions, setTuitions] = useState<TuitionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchTuitions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (subject !== "All") params.append("subject", subject);
      if (classLevel !== "All") params.append("classLevel", classLevel);
      if (mode !== "All") params.append("mode", mode);
      params.append("page", String(page));
      params.append("limit", "6");

      const res = await fetch(`${API_URL}/tuitions?${params.toString()}`);
      const data = await res.json();
      setTuitions(data.tuitions || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error("Failed to fetch tuitions:", error);
    } finally {
      setLoading(false);
    }
  }, [search, subject, classLevel, mode, page]);

  useEffect(() => {
    fetchTuitions();
  }, [fetchTuitions]);

  const handleReset = () => {
    setSearch("");
    setSubject("All");
    setClassLevel("All");
    setMode("All");
    setPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      {/* Page Header */}
      <div className="mb-8 space-y-2">
        <Badge variant="outline" className="text-primary border-primary/30">
          Verified Directory
        </Badge>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Browse All Tuitions
        </h1>
        <p className="text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{total}</span> approved tuition batches matching your criteria.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <Card className="p-4 md:p-5 mb-8 border-border/70 bg-muted/20">
        <div className="flex items-center gap-2 text-sm font-semibold mb-3 text-primary">
          <SlidersHorizontal className="h-4 w-4" /> Filter &amp; Search
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by title or subject..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 bg-background"
            />
          </div>

          {/* Subject Filter */}
          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub === "All" ? "All Subjects" : sub}
              </option>
            ))}
          </select>

          {/* Class Level Filter */}
          <select
            value={classLevel}
            onChange={(e) => {
              setClassLevel(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {CLASS_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === "All" ? "All Classes" : lvl}
              </option>
            ))}
          </select>

          {/* Mode Filter */}
          <div className="flex gap-2">
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                setPage(1);
              }}
              className="h-9 flex-1 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Modes" : m}
                </option>
              ))}
            </select>

            <Button variant="outline" size="icon" onClick={handleReset} title="Reset filters">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Tuitions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </Card>
          ))}
        </div>
      ) : tuitions.length === 0 ? (
        <div className="text-center py-16 border rounded-xl bg-muted/20 space-y-3">
          <p className="text-lg font-semibold">No tuitions found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search keywords or resetting the filters.
          </p>
          <Button variant="outline" onClick={handleReset}>
            Reset All Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tuitions.map((item) => (
              <TuitionCard key={item._id} tuition={item} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>

              {[...Array(totalPages)].map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Button
                    key={pageNum}
                    size="sm"
                    variant={page === pageNum ? "default" : "outline"}
                    onClick={() => setPage(pageNum)}
                    className={
                      page === pageNum
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                        : ""
                    }
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowseTuitionsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-14 text-center">Loading tuitions...</div>}>
      <BrowseTuitionsContent />
    </Suspense>
  );
}