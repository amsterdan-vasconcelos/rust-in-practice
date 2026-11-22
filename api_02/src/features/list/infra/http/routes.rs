use super::{create_list, delete_list, get_list, list_lists, update_list};
use crate::app_state::AppState;
use axum::{
    Router,
    routing::{get, post},
};
pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/lists",
            post(create_list::create_list).get(list_lists::list_lists),
        )
        .route(
            "/lists/{id}",
            get(get_list::get_list)
                .put(update_list::update_list)
                .delete(delete_list::delete_list),
        )
}
