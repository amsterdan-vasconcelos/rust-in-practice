import { createRouter, intentPreload } from "@solidjs/router";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/solid/progress";
import { lazy, Loading } from "solid-js";
import { SiteLayout } from "./components/SiteLayout";
import { NotFound } from "./pages/NotFound";
import { lessons as api01Lessons } from "./pages/axum/api_01/course";
import { lessons as api02Lessons } from "./pages/axum/api_02/course";
import "./styles.css";

const Router = createRouter({
    preloadLinks: intentPreload(),
    routes: [
        { path: "/", component: lazy(() => import("./pages/index")) },
        { path: "/axum", component: lazy(() => import("./pages/axum/index")) },
        {
            path: "/api-01",
            component: lazy(() => import("./pages/axum/api_01/index")),
        },
        {
            path: "/api-02",
            component: lazy(() => import("./pages/axum/api_02/index")),
        },
        ...[...api01Lessons, ...api02Lessons].map((lesson) => ({
            path: lesson.href,
            component: lazy(lesson.load),
        })),
        {
            path: "/api-01/*unknown",
            component: () => (
                <NotFound
                    title="Aula não encontrada"
                    href="/api-01/project"
                    action="Ir para a primeira aula"
                />
            ),
        },
        {
            path: "/api-02/*unknown",
            component: () => (
                <NotFound
                    title="Aula não encontrada"
                    href="/api-02/project"
                    action="Ir para a primeira aula"
                />
            ),
        },
        {
            path: "*404",
            component: () => (
                <NotFound
                    title="Página não encontrada"
                    href="/"
                    action="Voltar ao início"
                />
            ),
        },
    ],
});

export default function App() {
    return (
        <Router>
            {(route) => (
                <SiteLayout>
                    <Loading
                        fallback={
                            <main
                                class="page-width py-8"
                                id="conteudo"
                                tabindex="-1"
                                aria-busy="true"
                            >
                                <Progress value={null} class="grid max-w-xs gap-2">
                                    <ProgressLabel>Carregando...</ProgressLabel>
                                    <ProgressTrack class="h-1 overflow-hidden rounded-full bg-rust-tint">
                                        <ProgressIndicator class="h-full w-full rounded-full bg-rust motion-safe:animate-pulse" />
                                    </ProgressTrack>
                                </Progress>
                            </main>
                        }
                    >
                        {route.children}
                    </Loading>
                </SiteLayout>
            )}
        </Router>
    );
}
