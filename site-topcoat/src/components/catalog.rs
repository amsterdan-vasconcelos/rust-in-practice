use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

use crate::components::ui::card::{card, card_content, card_description, card_header, card_title};

#[component]
pub async fn course_card(
    cx: &Cx,
    title: &str,
    description: &str,
    href: Option<&str>,
) -> Result<impl View> {
    let status = if href.is_some() {
        "Disponível"
    } else {
        "Em breve"
    };
    Ok(view! {
        card(
            attrs: topcoat::view::attributes! { class="min-h-52 border-line bg-surface" },
            card_header(
                card_description((status))
                card_title((title))
            )
            card_content(
                <p class="text-muted">(description)</p>
                if let Some(href) = href {
                    <a
                        class="mt-5 inline-flex font-semibold text-rust-deep underline underline-offset-4"
                        href=(href)
                    >
                        "Abrir curso"
                    </a>
                }
            )
        )
    })
}

#[component]
pub async fn api_card(
    cx: &Cx,
    label: &str,
    title: &str,
    description: &str,
    href: Option<&str>,
) -> Result<impl View> {
    let status = if href.is_some() {
        "Disponível"
    } else {
        "Em breve"
    };
    Ok(view! {
        card(
            attrs: topcoat::view::attributes! { class="min-h-56 border-line bg-surface" },
            card_header(
                <p class="font-mono text-sm font-medium text-rust-deep">(label)</p>
                card_description((status))
                card_title((title))
            )
            card_content(
                <p class="text-muted">(description)</p>
                if let Some(href) = href {
                    <a
                        class="mt-5 inline-flex font-semibold text-rust-deep underline underline-offset-4"
                        href=(href)
                    >
                        "Começar esta API"
                    </a>
                }
            )
        )
    })
}
