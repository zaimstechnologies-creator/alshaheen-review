"use client";

import Image from "next/image";
import { LuArrowLeft } from "react-icons/lu";
import { RoadProgress } from "./RoadProgress";

type Props = { progress: number; status: string; onBack?: () => void };

/** Sticky header: back button, centred logo, step status and the road progress. */
export function AppHeader({ progress, status, onBack }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-base-300 bg-base-100">
      <div className="mx-auto grid h-16 max-w-xl grid-cols-[1fr_auto_1fr] items-center px-4">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label="Back" className="btn btn-circle btn-ghost">
            <LuArrowLeft className="size-5" />
          </button>
        ) : (
          <span />
        )}
        <Image src="/logo.png" alt="Al Shaheen Auto Hub" width={360} height={131} priority className="h-11 w-auto" />
        <span className="justify-self-end font-numeric text-sm font-semibold text-slate-500">{status}</span>
      </div>
      <RoadProgress progress={progress} />
    </header>
  );
}
