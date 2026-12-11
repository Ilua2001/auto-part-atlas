import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PpfApp from "@/components/PpfApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PPF Журнал — учёт оклейки авто" },
      { name: "description", content: "Доход, детали оклейки и автомобили — журнал мастера PPF." },
      { property: "og:title", content: "PPF Журнал — учёт оклейки авто" },
      { property: "og:description", content: "Доход, детали оклейки и автомобили — журнал мастера PPF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  // Data lives in the browser's storage, so render the app only after mount.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <PpfApp /> : <div className="min-h-screen bg-ink" />;
}
