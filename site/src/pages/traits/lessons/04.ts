import type { LessonContent } from "../model"

export default {
  description: "Read e Write mostram como combinar operações sem confundir a capacidade de um tipo com as condições de um valor.",
  glossary: ["trait", "ownership", "result", "question_mark", "generics"],
  sections: [
    {
      id: "leitura-generica",
      title: "A leitura depende de Read",
      terms: ["Read", "Write", "Result", "Operador ?"],
      blocks: [
        "`Read` e `Write` descrevem operações independentes. O bound `R: Read` permite usar os métodos de leitura, inclusive `read_to_string`. Uma função que usa as duas capacidades pode pedir `T: Read + Write`. Cada operação continua sujeita às condições do recurso usado.",
        {
          kind: "program",
          code: `use std::{
    fs::{self, File},
    io::{self, Cursor, Read, Write},
};

fn read_content<R: Read>(mut source: R) -> io::Result<String> {
    let mut content = String::new();
    source.read_to_string(&mut content)?;
    Ok(content)
}

fn main() -> io::Result<()> {
    println!(
        "{}",
        read_content(Cursor::new("Fonte em memória".as_bytes()))?
    );

    // O programa deve ser executado em um diretório de trabalho descartável.
    let path = "exemplo-leitura-rust.txt";
    let mut file = File::options().write(true).create_new(true).open(path)?;
    file.write_all("Fonte em arquivo".as_bytes())?;
    drop(file);
    let text = read_content(File::open(path)?)?;
    fs::remove_file(path)?;
    println!("{text}");
    Ok(())
}`,
          output: "Fonte em memória\nFonte em arquivo",
        },
        "`mut source` permite que a função empreste a fonte mutavelmente. A leitura avança o cursor e escreve no texto recebido como `&mut content`. `io::Result<String>` representa texto lido ou erro de I/O. `?` continua com o valor de `Ok` ou encerra a função propagando o erro. A leitura até o fim pode falhar, inclusive se os bytes não formarem UTF-8 válido.",
      ],
      references: [
        { title: "Read::read_to_string na biblioteca padrão", href: "https://doc.rust-lang.org/std/io/trait.Read.html#method.read_to_string" },
        { title: "Thinking in Traits — capacidades de I/O", href: "https://corrode.dev/blog/thinking-in-traits/" },
      ],
    },
    {
      id: "acesso-controlado",
      title: "O modo de abertura pertence ao valor",
      blocks: [
        "`File` implementa `Read` e `Write` como tipo. Um `File` obtido com `File::open` é aberto para leitura e uma tentativa de escrita pode falhar. A trait garante a disponibilidade do método. O estado do arquivo, as permissões e o sistema em que ele roda influenciam seu resultado.",
        {
          kind: "excerpt",
          code: `use std::{
    fs::File,
    io::{self, Read, Write},
    path::Path,
};

struct ReadOnlyFile(File);
impl ReadOnlyFile {
    fn open(path: &Path) -> io::Result<Self> {
        File::open(path).map(Self)
    }
}
impl Read for ReadOnlyFile {
    fn read(&mut self, bytes: &mut [u8]) -> io::Result<usize> {
        self.0.read(bytes)
    }
}

struct WriteOnlyFile(File);
impl WriteOnlyFile {
    fn open(path: &Path) -> io::Result<Self> {
        File::options().write(true).open(path).map(Self)
    }
}
impl Write for WriteOnlyFile {
    fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
        self.0.write(bytes)
    }

    fn flush(&mut self) -> io::Result<()> {
        self.0.flush()
    }
}`,
        },
        "Com o campo privado, a API pública do módulo pode controlar a construção e expor só a capacidade correspondente. `open` do wrapper de escrita abre um arquivo existente em modo de escrita. Os erros continuam no contrato. No CRM, uma rotina de relatório também pode receber apenas leitura de clientes, enquanto um importador recebe escrita. A divisão é útil quando os consumidores realmente têm permissões ou comportamentos independentes.",
      ],
      references: [{ title: "File::open e opções de abertura", href: "https://doc.rust-lang.org/std/fs/struct.File.html#method.open" }],
    },
  ],
} satisfies LessonContent
