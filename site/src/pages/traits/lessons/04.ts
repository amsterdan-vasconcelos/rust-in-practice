import type { LessonContent } from "../model"

export default {
  description: "O mesmo código lê de um arquivo e da memória. Depois, veja o que muda quando o arquivo só permite leitura.",
  glossary: ["trait", "ownership", "result", "question_mark", "generics"],
  sections: [
    {
      id: "leitura-generica",
      title: "A leitura depende de Read",
      terms: ["Read", "Write", "Result", "Operador ?"],
      blocks: [
        "Imagine que um importador de pedidos normalmente lê um arquivo. Para testar a leitura de um texto curto, seria prático fornecer os mesmos bytes direto da memória. O que a função precisa receber para atender aos dois casos?",
        "Ela precisa de uma fonte que saiba fornecer bytes. É isso que `R: Read` exige. No exemplo, `Cursor` faz esse papel para o texto em memória e `File` faz o mesmo para o arquivo. Rode o programa em um diretório descartável, pois ele cria e remove um arquivo de exemplo.",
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
        "A função chama `read_to_string` em `source`. Para avançar a posição da leitura, o método precisa de acesso mutável à fonte, por isso o argumento é `mut source`. O `&mut content` libera a escrita na `String` que vai receber o texto.",
        "E se o arquivo falhar durante a leitura ou os bytes não formarem texto UTF-8 válido? `io::Result<String>` dá lugar aos dois resultados possíveis. Com `?`, a função segue quando a leitura dá certo e retorna o erro ao chamador quando falha. `Ok(content)` devolve o texto quando todo o caminho funciona.",
        "A escrita usada para preparar o arquivo é outra capacidade, descrita por `Write`. Uma função que precisa ler e escrever na mesma fonte pode pedir `T: Read + Write`. A nossa função de leitura só precisa de `Read`.",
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
        "Agora acompanhe o arquivo que passa pela chamada `File::open(path)`. Ele é aberto para leitura. O tipo `File` oferece métodos de `Write`, então o compilador aceita uma tentativa de escrita, mas a escrita falha em execução porque esse arquivo foi aberto só para leitura. O modo de abertura e as permissões dizem o que dá para fazer com aquele recurso. A implementação da trait pertence ao tipo.",
        "Para distinguir os dois acessos já no código, podemos colocar `File` dentro de dois tipos. O primeiro expõe só leitura. O segundo abre um arquivo existente para escrita e expõe os métodos de `Write`. Observe para onde cada operação é encaminhada.",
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
        "Os métodos chamam `self.0`, o `File` de dentro. Com esse campo privado em um módulo que controla a construção, o código que usa os tipos recebe apenas as operações que o módulo decidiu disponibilizar.",
        "Essa divisão barra certos usos na compilação. Ainda precisamos tratar erros de I/O, como falta de espaço durante a escrita. Num repositório de clientes, o mesmo raciocínio permite oferecer apenas leitura aos relatórios e escrita ao importador, se o fluxo de cada um pedir acessos diferentes.",
      ],
      references: [{ title: "File::open e opções de abertura", href: "https://doc.rust-lang.org/std/fs/struct.File.html#method.open" }],
    },
  ],
} satisfies LessonContent
