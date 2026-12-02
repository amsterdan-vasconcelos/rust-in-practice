const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

impl Task {
    pub fn new(id: String, name: String, description: Option<String>) -> Result<Self, String> {
        let name = validate_name(name)?;

        let description = match description {
            Some(text) => Some(validate_description(text)?),
            None => None,
        };

        Ok(Self {
            id,
            name,
            description,
        })
    }
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}
