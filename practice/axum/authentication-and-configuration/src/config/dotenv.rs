use std::{collections::HashMap, fs, io};

pub fn read() -> io::Result<HashMap<String, String>> {
    let content = match fs::read(".env") {
        Ok(content) => content,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(HashMap::new()),
        Err(error) => return Err(error),
    };

    if content.contains(&0) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "o arquivo contém um byte nulo",
        ));
    }

    let mut values = HashMap::new();
    for entry in dotenvy::from_read_iter(content.as_slice()) {
        let (key, value) = entry.map_err(redact_error)?;
        values.entry(key).or_insert(value);
    }
    Ok(values)
}

fn redact_error(error: dotenvy::Error) -> io::Error {
    match error {
        dotenvy::Error::Io(error) => error,
        dotenvy::Error::LineParse(_, index) => io::Error::new(
            io::ErrorKind::InvalidData,
            format!("sintaxe inválida no índice {index} da entrada"),
        ),
        _ => io::Error::new(io::ErrorKind::InvalidData, "conteúdo inválido"),
    }
}
