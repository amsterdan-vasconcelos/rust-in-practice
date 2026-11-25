mod app;
mod components;
mod content;

#[tokio::main]
async fn main() {
    topcoat::start(app::router::router()).await.unwrap();
}
