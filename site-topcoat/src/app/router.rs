//! Topcoat router for Rust em Prática.

use topcoat::asset::RouterBuilderAssetExt;
use topcoat::router::{RouterBuilderDirectoryExt, RouterBuilderDiscoverExt};

pub fn router() -> topcoat::router::Router {
    topcoat::router::Router::builder()
        .discover()
        .assets(topcoat::asset::AssetBundle::load().unwrap())
        .serve_dir("/assets/{*file}", "public/assets")
        .serve_dir("/media/{*file}", "public")
        .build()
}
