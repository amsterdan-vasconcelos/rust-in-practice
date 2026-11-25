use topcoat::{
    Result,
    context::Cx,
    router::{
        error::{SeeOther, see_other},
        route,
    },
};

#[route(GET "/api-01/")]
pub async fn api_01_index(cx: &Cx) -> Result<SeeOther> {
    let _ = cx;
    Ok(see_other("/api-01/project"))
}
