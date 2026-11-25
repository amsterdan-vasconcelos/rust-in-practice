use serde::Deserialize;

use crate::components::lesson::navigation::LessonGroup;

#[derive(Deserialize)]
pub struct CourseNavigation {
    pub groups: Vec<LessonGroup>,
}

pub fn api_01_navigation() -> CourseNavigation {
    serde_json::from_str(include_str!("../conteudo/axum/api_01/navigation.json"))
        .expect("src/conteudo/axum/api_01/navigation.json must be valid")
}
