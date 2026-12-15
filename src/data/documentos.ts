export interface Documento {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  data: string;
  arquivo: string;
}

export const documentos: Documento[] = [
  {
    id: "glossario-visual-da-reforma-tributaria",
    titulo: "Glossário Visual da Reforma Tributária",
    descricao:
      "IBS, CBS, Imposto Seletivo e as demais siglas da Reforma Tributária explicadas de forma simples e ilustrada.",
    categoria: "Reforma Tributária",
    data: "2026-11-17",
    arquivo: "glossario-visual-da-reforma-tributaria.pdf",
  },
];
