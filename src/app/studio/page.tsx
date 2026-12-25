import type { Metadata } from "next";
import Studio from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Studio – ChromaForge",
  description: "Chroma key, backdrops, templates and export – all in your browser.",
};

export default function StudioPage() {
  return <Studio />;
}
