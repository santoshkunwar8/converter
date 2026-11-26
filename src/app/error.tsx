"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <span className="qc-tile size-16 rounded-2xl">
        <TriangleAlert className="size-8" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">This page hit a problem. Trying again usually fixes it.</p>
      <div className="mt-6 flex gap-3">
        <Button onClick={() => retry()}>
          <RotateCcw className="size-4" /> Try again
        </Button>
        <Button variant="outline" render={<Link href="/" />}>
          Go home
        </Button>
      </div>
    </div>
  );
}
