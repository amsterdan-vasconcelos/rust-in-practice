use std::io::{BufReader, Write};

use serde_json::Value;

use crate::{
    http::{HttpResponse, read_response},
    server::TestServer,
};

pub(super) fn test_bearer(server: &TestServer) -> String {
    let signup = post(
        server,
        "/signup",
        r#"{"name":"Fixture","email":"fixture@example.test","password":"senha-de-teste"}"#,
    );
    assert_eq!(signup.status, 201, "{}", signup.body);

    let signin = post(
        server,
        "/signin",
        r#"{"email":"fixture@example.test","password":"senha-de-teste"}"#,
    );
    assert_eq!(signin.status, 200, "{}", signin.body);

    let body: Value = serde_json::from_str(&signin.body).unwrap();
    format!("Bearer {}", body["access_token"].as_str().unwrap())
}

fn post(server: &TestServer, path: &str, body: &str) -> HttpResponse {
    let mut stream = server.connect();
    write!(
        stream,
        "POST {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{body}",
        body.len()
    )
    .unwrap();
    read_response(&mut BufReader::new(stream))
}
