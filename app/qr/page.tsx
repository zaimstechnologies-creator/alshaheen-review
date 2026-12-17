import type { Metadata } from "next";
import { QrStudio } from "./QrStudio";

export const metadata: Metadata = {
  title: "Review QR code | Al Shaheen Auto Hub",
  robots: { index: false, follow: false },
};

export default function QrPage() {
  return <QrStudio defaultUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ""} />;
}
