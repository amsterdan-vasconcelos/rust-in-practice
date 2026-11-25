use topcoat::{
    Result,
    context::Cx,
    router::page,
    view::{View, view},
};

use crate::content::lesson::{lesson_metadata, lesson_page};

const MARKDOWN: &str = include_str!("../../../../conteudo/axum/api_01/repository_contract.md");

#[page("/api-01/repository-contract", with(lesson_metadata(MARKDOWN)))]
pub async fn page(cx: &Cx) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        lesson_page(markdown: MARKDOWN, current_href: "/api-01/repository-contract")
    })
}
