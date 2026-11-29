"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4">
      <h2 className="text-3xl font-bold text-error">Something went wrong!</h2>
      <p className="opacity-75 mt-2 max-w-md">
        An unexpected error occurred while loading this page.
      </p>
      <div className="flex gap-3 mt-6">
        <button onClick={() => reset()} className="btn btn-outline">
          Try Again
        </button>
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}