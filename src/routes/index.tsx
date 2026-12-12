import { createFileRoute } from "@tanstack/react-router";
import { Trainer } from "@/components/Trainer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Сліподрук — тренажер друку наосліп QWERTY та ЙЦУКЕН" },
      { name: "description", content: "Безкоштовний тренажер десятипальцевого друку для англійської та української розкладок." },
      { property: "og:title", content: "Сліподрук — тренажер друку наосліп" },
      { property: "og:description", content: "Уроки друку наосліп для QWERTY та ЙЦУКЕН." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <main className="min-h-screen"><Trainer /></main>;
}
