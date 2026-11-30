import { createRouter, intentPreload } from "@solidjs/router";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/solid/progress";
import { lazy, Loading } from "solid-js";
import { SiteLayout } from "./components/SiteLayout";
import { NotFound } from "./pages/NotFound";
import { breadcrumbs as api01Breadcrumbs, coursePath as api01Path, lessons as api01Lessons } from "./pages/axum/api_01/course";
import { breadcrumbs as api02Breadcrumbs, coursePath as api02Path, lessons as api02Lessons } from "./pages/axum/api_02/course";
import { courseBreadcrumbs as traitsBreadcrumbs, lessons as traitLessons, coursePath as traitsPath, getLessonBreadcrumbs as getTraitsLessonBreadcrumbs } from "./pages/traits/manifest";
import "./styles.css";

const lessonCourses = [
    { lessons: api01Lessons, breadcrumbs: api01Breadcrumbs },
    { lessons: api02Lessons, breadcrumbs: api02Breadcrumbs },
];

const lessonBreadcrumbs = new Map(
    [
        ...lessonCourses.flatMap(({ lessons, breadcrumbs }) => lessons.map(({ href }) => [href, breadcrumbs] as const)),
        [traitsPath, traitsBreadcrumbs] as const,
        ...traitLessons.map(({ href, title }) => [href, getTraitsLessonBreadcrumbs(title)] as const),
    ],
);

const TraitsCourse = lazy(() => import("./pages/traits"));

const Router = createRouter({
    preloadLinks: intentPreload(),
    routes: [
        { path: "/", component: lazy(() => import("./pages/index")) },
        { path: "/axum", component: lazy(() => import("./pages/axum/index")) },
        { path: traitsPath, component: TraitsCourse },
        ...traitLessons.map(({ href }) => ({ path: href, component: TraitsCourse })),
        {
            path: api01Path,
            component: lazy(() => import("./pages/axum/api_01/index")),
        },
        {
            path: api02Path,
            component: lazy(() => import("./pages/axum/api_02/index")),
        },
        ...lessonCourses.flatMap(({ lessons }) => lessons.map((lesson) => ({
            path: lesson.href,
            component: lazy(lesson.load),
        }))),
        {
            path: `${api01Path}/*unknown`,
            component: () => (
                <NotFound
                    title="Aula não encontrada"
                    href={api01Lessons[0].href}
                    action="Ir para a primeira aula"
                />
            ),
        },
        {
            path: `${api02Path}/*unknown`,
            component: () => (
                <NotFound
                    title="Aula não encontrada"
                    href={api02Lessons[0].href}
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
                <SiteLayout getBreadcrumbs={(path) => lessonBreadcrumbs.get(path.replace(/\/$/, ""))}>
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
