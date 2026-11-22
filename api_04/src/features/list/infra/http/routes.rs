use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::list::infra::http::{create_list, delete_list, get_list, list_lists, update_list},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(create_list::create_list, list_lists::list_lists))
        .routes(routes!(
            get_list::get_list,
            update_list::update_list,
            delete_list::delete_list
        ))
}
