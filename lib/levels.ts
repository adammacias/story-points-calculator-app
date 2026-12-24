import { Estimate } from './estimate'

export const LEVEL_LABELS = ['Mínima', 'Pouca', 'Moderada', 'Extrema', 'Máxima']

export const LEVEL_EXAMPLES: Record<keyof Estimate, string[]> = {
  uncertainty: [
    'Já fizemos igual e sabemos exatamente o que fazer.',
    'Já fizemos algo parecido, restam poucos detalhes.',
    'O caminho é conhecido, mas há perguntas em aberto.',
    'Faltam definições de negócio ou o time conhece pouco a tecnologia.',
    'Ainda não sabemos como resolver, é preciso pesquisar antes.',
  ],
  complexity: [
    'Ajuste pontual, como trocar um texto ou uma cor.',
    'Mudança pequena em um só lugar, como um campo novo no formulário.',
    'Envolve algumas partes, como tela, API e validações.',
    'Mexe em vários módulos ou integrações e exige muitos testes.',
    'Mudança grande em todo o sistema, como uma migração.',
  ],
}
