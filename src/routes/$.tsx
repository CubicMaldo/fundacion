import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/site/NotFoundPage";

export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [{ title: "Página no encontrada | FUNASF" }, { name: "robots", content: "noindex" }],
  }),
  component: NotFoundPage,
});
