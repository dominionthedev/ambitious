import { RouteError, RouteNotFound } from "@/components/platform/RouteFeedback";
import { createFileRoute } from "@tanstack/react-router";
import { Homepage } from "@/components/ambitious/Homepage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ambitious — Give ambition a place to live" },
      {
        name: "description",
        content:
          "A living Atelier for your projects, products, theories and ideas. Share what you’re making, build your identity, and let people follow what comes next.",
      },
      { property: "og:title", content: "Ambitious — Give ambition a place to live" },
      {
        property: "og:description",
        content:
          "One beautifully yours Atelier for projects, products, theories and ideas—from first spark to whatever comes next.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Homepage,
});
