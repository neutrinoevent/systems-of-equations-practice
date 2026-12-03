(() => {
  const { skills, levels, lessons, generate, check, createProgress, pretty, drawLineGraph } = SATMath;
  const byId = id => document.getElementById(id);
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const topics = byId('topics');
  const topicPicker = byId('topic-picker');
  const compactTopics = window.matchMedia('(max-width: 800px)');
  const difficulty = byId('difficulty');
  const answerArea = byId('answer-area');
  const answerGuide = byId('answer-guide');
  const feedback = byId('feedback');
  const feedbackTitle = byId('feedback-title');
  const feedbackDetail = byId('feedback-detail');
  const primary = byId('primary-action');
  const similar = byId('similar-action');
  const hintAction = byId('hint-action');
  const reveal = byId('reveal-action');
  const skip = byId('skip-action');
  const theme = window.matchMedia('(prefers-color-scheme: dark)');
  const graph = byId('line-graph');
  const lastQuestions = new Map();
  let scope = 'elimination';
  let questionNumber = 0;
  let problem;
  let firstCheck;
  let usedHint;
  let finished;

  let storage;
  try {
    storage = window.localStorage;
  } catch {
    // Some browsers block storage for local files or private windows.
  }
  const progress = createProgress(storage);

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function renderTopics() {
    const groups = byId('skill-groups');
    for (const name of new Set(skills.map(skill => skill.group))) {
      const group = element('div', '', 'topic-group');
      group.append(element('h2', name));
      for (const skill of skills.filter(skill => skill.group === name)) {
        const button = element('button', skill.title, 'topic');
        button.type = 'button';
        button.dataset.scope = skill.id;
        group.append(button);
      }
      groups.append(group);
    }
  }

  function renderAnswer(answer) {
    answerArea.replaceChildren();
    if (answer.type === 'choice') {
      const fieldset = element('fieldset', '', 'answer-choices');
      fieldset.append(element('legend', 'Select one answer'));
      answer.choices.forEach((choice, index) => {
        const label = element('label', '', 'choice');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = choice;
        label.append(radio, element('span', String.fromCharCode(65 + index), 'choice-letter'), element('span', choice));
        label.children[1].setAttribute('aria-hidden', 'true');
        fieldset.append(label);
      });
      answerArea.append(fieldset);
      answerGuide.hidden = true;
      return;
    }

    const fields = element('div', '', 'answer-fields');
    const labels = answer.type === 'expression' ? ['Simplified expression']
      : answer.type === 'inequality' ? ['Solution inequality'] : answer.labels;
    for (const name of labels) {
      const field = element('label', '', 'answer-field');
      const label = answer.suffix ? `${name} (${answer.suffix})` : name;
      const input = document.createElement('input');
      input.type = 'text';
      input.name = 'answer';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.maxLength = 48;
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('aria-describedby', 'answer-guide');
      field.append(element('span', label), input);
      fields.append(field);
    }
    answerArea.append(fields);
    answerGuide.textContent = answer.type === 'expression'
      ? `Use ${answer.variable} as the variable. Enter one variable term and one constant at most.`
      : answer.type === 'inequality'
        ? `Use <, <=, >, or >=. For example, ${answer.variable} >= -3/2.`
        : 'Enter integers, fractions, or exact decimals.';
    answerGuide.hidden = false;
  }

  function showHint(visible) {
    byId('hint-panel').hidden = !visible;
    hintAction.setAttribute('aria-expanded', String(visible));
    hintAction.textContent = visible ? 'Hide hint' : 'Hint';
  }

  function renderQuestionTable(data) {
    byId('question-table-panel').hidden = !data;
    const table = byId('question-table');
    table.replaceChildren();
    if (!data) return;
    const header = table.createTHead().insertRow();
    for (const label of data.headers) {
      const cell = element('th', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const body = table.createTBody();
    for (const values of data.rows) {
      body.insertRow().append(...values.map(value => element('td', pretty(value))));
    }
  }

  function startQuestion({ focus = false, nextScope = scope } = {}) {
    let signature;
    for (let attempt = 0; attempt < 5; attempt++) {
      problem = generate(nextScope, Number(difficulty.value));
      signature = JSON.stringify([problem.prompt, problem.equations, problem.context, problem.graph, problem.table]);
      if (signature !== lastQuestions.get(problem.skill.id)) break;
    }
    lastQuestions.set(problem.skill.id, signature);

    firstCheck = true;
    usedHint = false;
    finished = false;
    byId('question-topic').textContent = problem.skill.title;
    byId('question-number').textContent = `Question ${++questionNumber}`;
    byId('question-heading').textContent = problem.prompt;
    const context = byId('question-context');
    context.replaceChildren(...(problem.context ?? []).map(line => element('p', line)));
    context.hidden = !problem.context;
    byId('equation-panel').hidden = !problem.equations;
    const equations = byId('equations');
    equations.replaceChildren(...(problem.equations ?? []).map(line => element('div', line)));
    equations.classList.toggle('system', Boolean(problem.system));
    byId('graph-panel').hidden = !problem.graph;
    if (problem.graph) drawLineGraph(graph, problem.graph);
    renderQuestionTable(problem.table);
    byId('hint-text').textContent = problem.hint;
    showHint(false);
    hintAction.hidden = false;
    reveal.hidden = false;
    skip.hidden = false;
    similar.hidden = true;
    byId('solution-panel').hidden = true;
    byId('solution-steps').replaceChildren();
    feedbackTitle.textContent = '';
    feedbackDetail.textContent = '';
    feedback.removeAttribute('data-kind');
    answerArea.removeAttribute('data-result');
    primary.textContent = 'Check answer';
    renderAnswer(problem.answer);
    if (focus) byId('question-heading').focus();
  }

  function selectScope(nextScope) {
    if (nextScope === scope && problem) return;
    scope = nextScope;
    for (const button of topics.querySelectorAll('[data-scope]')) {
      if (button.dataset.scope === scope) {
        button.setAttribute('aria-current', 'true');
        byId('selected-topic').textContent = button.textContent;
      } else {
        button.removeAttribute('aria-current');
      }
    }
    startQuestion();
  }

  function showFeedback(kind, title, detail = '') {
    feedbackTitle.textContent = title;
    feedbackDetail.textContent = detail;
    feedback.dataset.kind = kind;
  }

  function finish(message, kind, offerSimilar) {
    finished = true;
    if (problem.graph) drawLineGraph(graph, problem.graph, true);
    for (const input of answerArea.querySelectorAll('input')) {
      if (input.type === 'radio') input.disabled = true;
      else input.readOnly = true;
    }
    showFeedback(kind, message);
    if (kind === 'success') answerArea.dataset.result = 'correct';
    byId('solution-steps').replaceChildren(...problem.steps.map(step => element('li', step)));
    byId('solution-panel').hidden = false;
    hintAction.hidden = true;
    reveal.hidden = true;
    skip.hidden = true;
    similar.hidden = !offerSimilar || scope === problem.skill.id;
    primary.textContent = offerSimilar && similar.hidden ? 'Try a similar question' : 'Next question';
    primary.focus({ preventScroll: true });
  }

  function accuracy(stats) {
    return stats.worked ? `${Math.round(stats.firstTry / stats.worked * 100)}%` : '—';
  }

  function renderProgress() {
    const totals = progress.totals();
    byId('sidebar-accuracy').textContent = accuracy(totals);
    byId('sidebar-streak').textContent = totals.streak;
    byId('total-worked').textContent = totals.worked;
    byId('total-accuracy').textContent = accuracy(totals);
    byId('best-streak').textContent = totals.best;
    byId('progress-rows').replaceChildren(...skills.map(skill => {
      const stats = progress.forSkill(skill.id);
      const row = document.createElement('tr');
      const heading = element('th', skill.title);
      heading.scope = 'row';
      row.append(heading, ...[stats.worked, stats.solved, stats.revealed, accuracy(stats)].map(value => element('td', value)));
      return row;
    }));
  }

  function showView(view) {
    for (const button of viewButtons) {
      const id = button.dataset.view;
      byId(id).hidden = id !== view;
      if (id === view) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    byId(`${view}-heading`).focus();
  }

  function renderLessons() {
    const grid = byId('lesson-list');
    for (const skill of skills) {
      const lesson = lessons[skill.id];
      const card = element('article', '', 'lesson');
      const example = element('div', '', 'lesson-example');
      example.append(...lesson.example.map(line => element('div', line)));
      const button = element('button', 'Practice this skill', 'button secondary');
      button.type = 'button';
      button.addEventListener('click', () => {
        selectScope(skill.id);
        showView('practice');
      });
      card.append(element('h2', skill.title), element('p', lesson.idea), example, element('p', lesson.takeaway), button);
      grid.append(card);
    }
  }

  for (const button of viewButtons) button.addEventListener('click', () => showView(button.dataset.view));
  topics.addEventListener('click', event => {
    const button = event.target.closest('button[data-scope]');
    if (!button) return;
    selectScope(button.dataset.scope);
    if (compactTopics.matches) {
      topicPicker.open = false;
      topicPicker.querySelector('summary').focus();
    }
  });
  compactTopics.addEventListener('change', event => { topicPicker.open = !event.matches; });
  theme.addEventListener('change', () => {
    if (problem.graph) drawLineGraph(graph, problem.graph, finished);
  });
  topicPicker.open = !compactTopics.matches;
  difficulty.replaceChildren(...levels.map((level, index) => new Option(level, index)));
  difficulty.addEventListener('change', () => startQuestion());
  skip.addEventListener('click', () => startQuestion({ focus: true }));
  similar.addEventListener('click', () => startQuestion({ focus: true, nextScope: problem.skill.id }));
  hintAction.addEventListener('click', () => {
    usedHint = true;
    showHint(byId('hint-panel').hidden);
  });
  reveal.addEventListener('click', () => {
    progress.record(problem.skill.id, { first: firstCheck, outcome: 'revealed' });
    renderProgress();
    finish('Solution ready to review.', 'review', true);
  });

  byId('answer-form').addEventListener('submit', event => {
    event.preventDefault();
    if (finished) {
      startQuestion({ focus: true });
      return;
    }
    const inputs = [...answerArea.querySelectorAll('input')];
    const values = problem.answer.type === 'choice'
      ? [inputs.find(input => input.checked)?.value ?? '']
      : inputs.map(input => input.value);
    const result = check(problem.answer, values);
    if (result.error) {
      showFeedback('format', 'Check your entry.', result.error);
      inputs[0].focus();
      return;
    }
    const revised = !firstCheck;
    progress.record(problem.skill.id, {
      first: firstCheck,
      firstTry: result.correct && !usedHint,
      outcome: result.correct ? 'solved' : undefined,
    });
    firstCheck = false;
    renderProgress();
    if (result.correct) {
      const message = revised ? 'Correct after a retry.' : usedHint ? 'Correct with a hint.' : 'Correct on the first check.';
      finish(message, 'success', revised || usedHint);
    } else {
      showFeedback('retry', 'Try again.', lessons[problem.skill.id].retry);
    }
  });

  renderTopics();
  selectScope(scope);
  renderLessons();
  renderProgress();
})();
