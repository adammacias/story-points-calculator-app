import { Advice, Estimate } from './estimate'

export type Locale = 'en' | 'pt-br'

export type Dictionary = {
  htmlLang: string;
  openGraphLocale: string;
  title: string;
  description: string;
  tagline: string;
  toggleTheme: string;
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
  taskName: string;
  taskPlaceholder: string;
  save: string;
  saved: string;
  history: string;
  historyHint: string;
  historyEmpty: string;
  removeFromHistory: (task: string) => string;
  scaleTitle: string;
  scaleEdit: string;
  scaleHint: string;
  scaleValue: (position: number, total: number) => string;
  scaleSave: string;
  scaleReset: string;
  scaleSaved: string;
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
    description: 'Estimate tasks in story points from their uncertainty and complexity, on a Fibonacci scale.',
    tagline: 'Set uncertainty and complexity to find the size of a task.',
    toggleTheme: 'Toggle light and dark theme',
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
    copy: 'Copy estimate',
    copied: 'Copied!',
    copyError: 'Could not copy. Use the link in the address bar.',
    taskName: 'Task name',
    taskPlaceholder: 'E.g. PROJ-123 Sign in with Google',
    save: 'Save to history',
    saved: 'Saved to history.',
    history: 'History',
    historyHint: 'The last 100 estimates, saved only in this browser. Select one to open it again.',
    historyEmpty: 'Name the task and save it to find the estimate here later. It stays only in this browser.',
    removeFromHistory: (task) => `Remove from history: ${task}`,
    scaleTitle: 'Where the number comes from',
    scaleEdit: 'Adjust team scale',
    scaleHint: 'Values from the smallest to the biggest task. From the 6th value on, the app suggests splitting. To share the scale with your team, send a copied estimate: whoever opens the link can adopt it.',
    scaleValue: (position, total) => `Scale value ${position} of ${total}`,
    scaleSave: 'Save scale',
    scaleReset: 'Restore default',
    scaleSaved: 'Scale saved in this browser.',
    scaleError: 'Each value must be equal to or greater than the previous one.',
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
    description: 'Estime tarefas em story points a partir da incerteza e da complexidade, na escala de Fibonacci.',
    tagline: 'Ajuste incerteza e complexidade e descubra o tamanho da tarefa.',
    toggleTheme: 'Alternar tema claro e escuro',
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
    copy: 'Copiar estimativa',
    copied: 'Copiado!',
    copyError: 'Não foi possível copiar. Use o link da barra de endereço.',
    taskName: 'Nome da tarefa',
    taskPlaceholder: 'Ex.: PROJ-123 Login com Google',
    save: 'Salvar no histórico',
    saved: 'Salvo no histórico.',
    history: 'Histórico',
    historyHint: 'As últimas 100 estimativas, salvas só neste navegador. Selecione uma para abrir de novo.',
    historyEmpty: 'Dê um nome à tarefa e salve para achar a estimativa aqui depois. Ela fica só neste navegador.',
    removeFromHistory: (task) => `Remover do histórico: ${task}`,
    scaleTitle: 'De onde vem o número',
    scaleEdit: 'Ajustar escala do time',
    scaleHint: 'Valores da menor para a maior tarefa. A partir do 6º, o app sugere dividir. Para passar a escala ao time, envie uma estimativa copiada: quem abrir o link pode adotar a escala.',
    scaleValue: (position, total) => `Valor ${position} de ${total} da escala`,
    scaleSave: 'Salvar escala',
    scaleReset: 'Voltar ao padrão',
    scaleSaved: 'Escala salva neste navegador.',
    scaleError: 'Cada valor precisa ser igual ou maior que o anterior.',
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
