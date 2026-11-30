export const CATEGORIAS = ["Pessoal", "Trabalho", "Ginásio", "Alimentação", "Saúde"];

export function categoriaValida(categoria: string): boolean {
  return CATEGORIAS.includes(categoria);
}
