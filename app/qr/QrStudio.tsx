"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { LuDownload, LuExternalLink } from "react-icons/lu";
import { download, renderQrAssets } from "@/lib/qr-art";

type Assets = Awaited<ReturnType<typeof renderQrAssets>>;

const isValidUrl = (value: string) => URL.canParse(value) && /^https?:/.test(value);

export function QrStudio({ defaultUrl }: { defaultUrl: string }) {
  // Until edited, use the configured site URL, else this page's own address.
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const [edited, setEdited] = useState<string | null>(null);
  const url = edited ?? (defaultUrl || origin);
  const [assets, setAssets] = useState<Assets | null>(null);
  const valid = isValidUrl(url);

  useEffect(() => {
    if (!valid) return;
    let current: Assets | null = null;
    const timer = window.setTimeout(async () => {
      current = await renderQrAssets(url);
      setAssets(current);
    }, 250);
    return () => {
      window.clearTimeout(timer);
      if (current) URL.revokeObjectURL(current.svgUrl);
    };
  }, [url, valid]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Image src="/logo.png" alt="Al Shaheen Auto Hub" width={360} height={131} priority className="h-12 w-auto" />
      <h1 className="mt-8 text-4xl leading-none font-extrabold tracking-[-0.03em] text-neutral uppercase sm:text-5xl">
        Review QR code
      </h1>
      <p className="mt-3 max-w-xl text-slate-600">
        Print it at reception, on the service desk and on invoices. Scanning it opens the review app straight away.
      </p>

      <fieldset className="fieldset mt-8 max-w-xl">
        <legend className="fieldset-legend text-base text-neutral">Review app address</legend>
        <input
          value={url}
          onChange={(e) => setEdited(e.target.value.trim())}
          inputMode="url"
          className="input input-lg w-full"
        />
        <p className={valid ? "label whitespace-normal" : "label font-semibold text-primary"}>
          {valid
            ? "Use your live address before printing. A code made on localhost won't work on phones."
            : "Enter a full web address starting with https://"}
        </p>
      </fieldset>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <Preview title="QR code" src={assets?.qrPng} alt="Review QR code">
          <DownloadButton onClick={() => assets && download(assets.qrPng, "alshaheen-review-qr.png")} disabled={!assets}>
            PNG, 2400 px
          </DownloadButton>
          <DownloadButton onClick={() => assets && download(assets.svgUrl, "alshaheen-review-qr.svg")} disabled={!assets} outline>
            SVG for print shops
          </DownloadButton>
        </Preview>

        <Preview title="Counter card (A6)" src={assets?.cardPng} alt="Printable review card">
          <DownloadButton onClick={() => assets && download(assets.cardPng, "alshaheen-review-card-a6.png")} disabled={!assets}>
            Card PNG, 300 dpi
          </DownloadButton>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline rounded-full border-base-300">
            <LuExternalLink className="size-4" /> Open the review app
          </a>
        </Preview>
      </div>

      <p className="mt-10 max-w-xl text-sm text-slate-500">
        Before printing a batch, scan the file with two or three different phones. Print the code at least 3 cm wide.
      </p>
    </main>
  );
}

function Preview({ title, src, alt, children }: { title: string; src?: string; alt: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-neutral">{title}</h2>
      <div className="card mt-3 aspect-square place-items-center border border-base-300 bg-base-100 p-5">
        {src ? (
          <motion.img key={src} src={src} alt={alt} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="max-h-full" />
        ) : (
          <div className="skeleton size-full" />
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

function DownloadButton({
  children,
  onClick,
  disabled,
  outline,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
  outline?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={outline ? "btn btn-outline rounded-full border-base-300" : "btn btn-neutral rounded-full"}
    >
      <LuDownload className="size-4" /> {children}
    </button>
  );
}
