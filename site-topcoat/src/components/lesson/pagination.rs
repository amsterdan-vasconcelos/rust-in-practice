use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

use super::navigation::{LessonGroup, lesson_href, lesson_title};

#[component]
pub async fn lesson_pagination(cx: &Cx, number: u8, groups: &[LessonGroup]) -> Result<impl View> {
    let _ = cx;
    let previous = number.checked_sub(1);
    let next = (number < 11).then_some(number + 1);

    Ok(view! {
        <nav
            class="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
            aria-label="Navegação entre aulas"
        >
            if let Some(previous) = previous {
                <a
                    class="rounded-xl border border-line bg-surface p-4 hover:bg-catalog"
                    href=(lesson_href(groups, previous))
                >
                    <span class="block text-sm text-muted">"Aula anterior"</span>
                    <span class="mt-1 block font-semibold">
                        (lesson_title(groups, previous))
                    </span>
                </a>
            } else {
                <span></span>
            }
            if let Some(next) = next {
                <a
                    class="rounded-xl border border-[#dcad98] bg-rust-tint p-4 text-rust-deep hover:bg-[#f7e5db] sm:text-right"
                    href=(lesson_href(groups, next))
                >
                    <span class="block text-sm">"Próxima aula"</span>
                    <span class="mt-1 block font-semibold">
                        (lesson_title(groups, next))
                    </span>
                </a>
            } else {
                <a
                    class="rounded-xl border border-[#dcad98] bg-rust-tint p-4 text-rust-deep hover:bg-[#f7e5db] sm:text-right"
                    href="/axum/"
                >
                    <span class="block text-sm">"Concluiu a API 01?"</span>
                    <span class="mt-1 block font-semibold">
                        "Voltar ao curso de Axum"
                    </span>
                </a>
            }
        </nav>
    })
}
