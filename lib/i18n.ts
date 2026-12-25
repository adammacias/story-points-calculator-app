import { Advice, Estimate } from './estimate'
import { PresetId } from './scale'

export type Locale = 'en' | 'pt-br'

export type Dictionary = {
  htmlLang: string;
  openGraphLocale: string;
  title: string;
  shortTitle: string;
  description: string;
  tagline: string;
  toggleTheme: string;
  settings: string;
  close: string;
  table: string;
  features: string;
  featuresHint: string;
  result: string;
  uncertainty: string;
  complexity: string;
  decrease: Record<keyof Estimate, string>;
  increase: Record<keyof Estimate, string>;
  points: (points: number) => string;
  advice: Record<Advice, string>;
  copy: string;
  copied: string;
  copyError: string;
  taskTitle: string;
  taskPlaceholder: string;
  save: string;
  saved: string;
  history: string;
  historyHint: string;
  historyEmpty: string;
  untitledTask: string;
  removeFromHistory: (task: string) => string;
  scaleTitle: string;
  scale: string;
  scaleHint: string;
  scaleNames: Record<PresetId, string>;
  customScale: string;
  customScaleHint: string;
  scaleValue: (position: number, total: number) => string;
  scaleError: string;
  otherScale: string;
  adoptScale: string;
  useMyScale: string;
  levels: string[];
  levelExamples: Record<keyof Estimate, string[]>;
}

export const LOCALE_PATHS: Record<Locale, string> = {
  en: '/',
  'pt-br': '/pt-br/',
}

export const LOCALE_STORAGE_KEY = 'locale'

// Só a página em inglês (/) redireciona. A escolha feita no botão de idioma
// vale mais que o idioma do navegador.
export const LOCALE_SCRIPT = `(function () {
  var locale
  try { locale = localStorage.getItem('${LOCALE_STORAGE_KEY}') } catch (e) {}
  if (locale ? locale === 'pt-br' : /^pt\\b/i.test(navigator.language)) {
    location.replace('${LOCALE_PATHS['pt-br']}' + location.search + location.hash)
  }
})()`

export const saveLocale = (locale: Locale) => {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Sem acesso ao localStorage, vale o idioma do navegador.
  }
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    htmlLang: 'en',
    openGraphLocale: 'en_US',
    title: 'Story Points Calculator',
    shortTitle: 'Story Points',
    description: 'Estimate tasks in story points from their uncertainty and complexity, on a Fibonacci scale.',
    tagline: 'Set uncertainty and complexity to find the size of a task.',
    toggleTheme: 'Toggle light and dark theme',
    settings: 'Settings',
    close: 'Close',
    table: 'Points table',
    features: 'Features',
    featuresHint: 'Turning the history off does not delete saved estimates.',
    result: 'Result',
    uncertainty: 'Uncertainty',
    complexity: 'Complexity',
    decrease: { uncertainty: 'Decrease uncertainty', complexity: 'Decrease complexity' },
    increase: { uncertainty: 'Increase uncertainty', complexity: 'Increase complexity' },
    points: (points) => (points === 1 ? '1 Point' : `${points.toLocaleString('en')} Points`),
    advice: {
      refine: 'Technical or business uncertainty is high. How about REFINING the task?',
      split: 'This task is big. How about SPLITTING it into smaller parts?',
      simplify: 'Complexity is high, but the size is acceptable. Can you SIMPLIFY anything?',
      ok: 'All good! This task is the ideal size.',
    },
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Could not copy. Use the link in the address bar.',
    taskTitle: 'Task title',
    taskPlaceholder: 'Enter the task title...',
    save: 'Save',
    saved: 'Saved to history.',
    history: 'History',
    historyHint: 'The last 100 estimates, saved only in this browser. Select one to open it again.',
    historyEmpty: 'Save an estimate to find it here later. It stays only in this browser.',
    untitledTask: 'Untitled task',
    removeFromHistory: (task) => `Remove from history: ${task}`,
    scaleTitle: 'Where the number comes from',
    scale: 'Team scale',
    scaleHint: 'The choice stays in this browser and goes along in copied links. The tip to split a task starts at the 6th value.',
    scaleNames: {
      poker: 'Planning Poker',
      fibonacci: 'Fibonacci',
      half: 'With half point',
      double: 'Doubling',
      linear: '1 to 9',
    },
    customScale: 'Custom',
    customScaleHint: 'You set the nine values.',
    scaleValue: (position, total) => `Scale value ${position} of ${total}`,
    scaleError: 'Use values from 0.1 to 999, with up to one decimal place, each equal to or greater than the previous one.',
    otherScale: 'This estimate uses a different scale from yours.',
    adoptScale: 'Adopt this scale',
    useMyScale: 'Use my scale',
    levels: ['Minimal', 'Low', 'Moderate', 'Extreme', 'Maximum'],
    levelExamples: {
      uncertainty: [
        'We have done the same before and know exactly what to do.',
        'We have done something similar, few details are left.',
        'The path is known, but there are open questions.',
        'Business rules are missing or the team barely knows the technology.',
        'We do not know how to solve it yet, research comes first.',
      ],
      complexity: [
        'A tiny change, like updating a text or a color.',
        'A small change in one place, like a new form field.',
        'Touches a few parts, like screen, API and validation.',
        'Touches several modules or integrations and needs a lot of testing.',
        'A big change across the whole system, like a migration.',
      ],
    },
  },
  'pt-br': {
    htmlLang: 'pt-BR',
    openGraphLocale: 'pt_BR',
    title: 'Calculadora de Story Points',
    shortTitle: 'Story Points',
    description: 'Estime tarefas em story points a partir da incerteza e da complexidade, na escala de Fibonacci.',
    tagline: 'Ajuste incerteza e complexidade e descubra o tamanho da tarefa.',
    toggleTheme: 'Alternar tema claro e escuro',
    settings: 'Ajustes',
    close: 'Fechar',
    table: 'Tabela de pontos',
    features: 'Funcionalidades',
    featuresHint: 'Desativar o histórico não apaga as estimativas salvas.',
    result: 'Resultado',
    uncertainty: 'Incerteza',
    complexity: 'Complexidade',
    decrease: { uncertainty: 'Diminuir incerteza', complexity: 'Diminuir complexidade' },
    increase: { uncertainty: 'Aumentar incerteza', complexity: 'Aumentar complexidade' },
    points: (points) => `${points.toLocaleString('pt-BR')} ${points < 2 ? 'Ponto' : 'Pontos'}`,
    advice: {
      refine: 'Incerteza técnica e/ou de negócio está alta, que tal REFINAR a tarefa?',
      split: 'A tarefa está grande, que tal DIVIDIR em partes menores?',
      simplify: 'Complexidade está alta, mas o tamanho é aceitável. Dá para SIMPLIFICAR algo?',
      ok: 'Tudo certo! Tarefa com tamanho ideal.',
    },
    copy: 'Copiar',
    copied: 'Copiado',
    copyError: 'Não foi possível copiar. Use o link da barra de endereço.',
    taskTitle: 'Título da tarefa',
    taskPlaceholder: 'Digite o título da tarefa...',
    save: 'Salvar',
    saved: 'Salvo no histórico.',
    history: 'Histórico',
    historyHint: 'As últimas 100 estimativas, salvas só neste navegador. Selecione uma para abrir de novo.',
    historyEmpty: 'Salve uma estimativa para achar aqui depois. Ela fica só neste navegador.',
    untitledTask: 'Tarefa sem título',
    removeFromHistory: (task) => `Remover do histórico: ${task}`,
    scaleTitle: 'De onde vem o número',
    scale: 'Escala do time',
    scaleHint: 'A escolha fica neste navegador e vai junto nos links copiados. A sugestão de dividir começa no 6º valor.',
    scaleNames: {
      poker: 'Planning Poker',
      fibonacci: 'Fibonacci',
      half: 'Com meio ponto',
      double: 'Dobrando',
      linear: 'De 1 a 9',
    },
    customScale: 'Personalizada',
    customScaleHint: 'Você define os nove valores.',
    scaleValue: (position, total) => `Valor ${position} de ${total} da escala`,
    scaleError: 'Use valores de 0,1 a 999, com até uma casa decimal, cada um igual ou maior que o anterior.',
    otherScale: 'Esta estimativa usa uma escala diferente da sua.',
    adoptScale: 'Adotar esta escala',
    useMyScale: 'Usar a minha',
    levels: ['Mínima', 'Pouca', 'Moderada', 'Extrema', 'Máxima'],
    levelExamples: {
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
    },
  },
}
