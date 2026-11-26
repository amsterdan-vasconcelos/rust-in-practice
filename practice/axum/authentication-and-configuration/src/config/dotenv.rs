use std::{fs, io};

pub fn load() -> io::Result<()> {
    let content = match fs::read(".env") {
        Ok(content) => content,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(error),
    };

    // Um byte nulo faria o carregador tentar gravar uma variável inválida no ambiente.
    if content.contains(&0) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "o arquivo contém um byte nulo",
        ));
    }

    dotenvy::from_read(content.as_slice()).map_err(|error| match error {
        dotenvy::Error::Io(error) => error,
        dotenvy::Error::LineParse(_, index) => io::Error::new(
            io::ErrorKind::InvalidData,
            format!("sintaxe inválida no índice {index} da entrada"),
        ),
        _ => io::Error::new(io::ErrorKind::InvalidData, "conteúdo inválido"),
    })
}
