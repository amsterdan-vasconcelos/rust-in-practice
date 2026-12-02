import { createRouter, intentPreload } from "@solidjs/router";
import { Progress, ProgressLabel } from "~/components/ui/progress";
import { lazy, Loading } from "solid-js";
import { SiteLayout } from "./components/SiteLayout";
import { NotFound } from "./pages/NotFound";
import { breadcrumbs as api01Breadcrumbs, coursePath as api01Path, lessons as api01Lessons } from "./pages/axum/api_01/course";
import { breadcrumbs as api02Breadcrumbs, coursePath as api02Path, lessons as api02Lessons } from "./pages/axum/api_02/course";
import { breadcrumbs as api03Breadcrumbs, coursePath as api03Path, lessons as api03Lessons } from "./pages/axum/api_03/course";
import { courseBreadcrumbs as traitsBreadcrumbs, lessons as traitLessons, coursePath as traitsPath, getLessonBreadcrumbs as getTraitsLessonBreadcrumbs } from "./pages/traits/manifest";
import "./styles.css";

const axumCourses = [
    {
        path: api01Path, index: () => import("./pages/axum/api_01/index"),
        lessons: api01Lessons, breadcrumbs: api01Breadcrumbs,
    },
    {
        path: api02Path, index: () => import("./pages/axum/api_02/index"),
        lessons: api02Lessons, breadcrumbs: api02Breadcrumbs,
    },
    {
        path: api03Path, index: () => import("./pages/axum/api_03/index"),
        lessons: api03Lessons, breadcrumbs: api03Breadcrumbs,
    },
];

const lessonBreadcrumbs = new Map(
    [
        ...axumCourses.flatMap(({ lessons, breadcrumbs }) => lessons.map(({ href }) => [href, breadcrumbs] as const)),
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
            path: api01Path + "/turso",
            component: lazy(() => import("./pages/axum/api_01/index").then((module) => ({ default: module.Api01DatabaseRedirect }))),
        },
        ...["list-turso", "task-turso"].map((slug) => ({
            path: api02Path + "/" + slug,
            component: lazy(() => import("./pages/axum/api_02/index").then((module) => ({ default: module.Api02DatabaseRedirect }))),
        })),
        ...axumCourses.flatMap(({ path, index, lessons }) => [
            { path, component: lazy(index) },
            ...lessons.map((lesson) => ({
                path: lesson.href,
                component: lazy(lesson.load),
            })),
            {
                path: path + "/*unknown",
                component: () => (
                    <NotFound
                        title="Aula não encontrada"
                        href={lessons[0].href}
                        action="Ir para a primeira aula"
                    />
                ),
            },
        ]),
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
                                <Progress value={null} class="navigation-progress grid max-w-xs gap-2">
                                    <ProgressLabel>Carregando...</ProgressLabel>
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
