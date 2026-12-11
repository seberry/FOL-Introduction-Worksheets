(() => {
  'use strict';

  const storageKey = 'p250-final-review-fa26';
  const byId = id => document.getElementById(id);
  const diagnostics = byId('diagnostic-view');
  const plan = byId('study-plan');
  const picker = byId('jump-to-topic');
  const previous = byId('previous-topic');
  const next = byId('next-topic');
  const review = byId('mark-review');

  const topics = [...diagnostics.querySelectorAll('article[data-weeks]')].map(element => ({
    element,
    heading: element.querySelector('h3'),
    meta: element.querySelector('.meta'),
    materials: element.querySelector('.study-materials'),
    tasks: [...element.querySelectorAll('input[name="task"]')],
    choice: null,
  }));

  let current = 0;
  let view = 'diagnostics';

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return;
      if (Number.isInteger(saved.current) && saved.current >= 0 && saved.current < topics.length) {
        current = saved.current;
      }
      if (saved.view === 'plan') view = 'plan';
      for (const topic of topics) {
        const choice = saved.choices?.[topic.heading.id];
        if (choice === 'review' || choice === 'ready') {
          topic.choice = choice;
        } else if (Array.isArray(saved.weeks) && topic.element.dataset.weeks.split(' ').some(week => saved.weeks.includes(week))) {
          topic.choice = 'review';
        }
        for (const task of topic.tasks) {
          task.checked = Array.isArray(saved.tasks) && saved.tasks.includes(task.id);
        }
      }
    } catch {
      // The page works for this visit when storage is unavailable.
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        current,
        view,
        choices: Object.fromEntries(topics.map(topic => [topic.heading.id, topic.choice])),
        tasks: topics.flatMap(topic => topic.tasks.filter(task => task.checked).map(task => task.id)),
      }));
    } catch {
      byId('save-note').textContent = 'Your choices and checkmarks are available during this visit.';
    }
  }

  function render() {
    const studying = view === 'plan';
    const reviewed = topics.filter(topic => topic.choice === 'review');
    const decided = topics.filter(topic => topic.choice !== null).length;
    const active = topics[current];
    const choiceText = { ready: ' · Comfortable', review: ' · Added to checklist' };

    diagnostics.hidden = studying;
    plan.hidden = !studying;
    byId('open-diagnostics').setAttribute('aria-pressed', String(!studying));
    byId('open-plan').setAttribute('aria-pressed', String(studying));
    byId('plan-count').textContent = `(${reviewed.length})`;
    byId('topic-status').textContent = `Topic ${current + 1} of ${topics.length}${choiceText[active.choice] ?? ''}`;
    picker.value = String(current);
    previous.disabled = current === 0;
    next.textContent = current === topics.length - 1 ? 'View my checklist' : 'Next topic';
    review.textContent = active.choice === 'review' ? 'Keep on my checklist' : 'Add to my checklist';

    for (const [index, topic] of topics.entries()) {
      topic.element.hidden = index !== current;
      topic.planCard.hidden = topic.choice !== 'review';
    }

    const tasks = reviewed.flatMap(topic => topic.tasks);
    const checked = tasks.filter(task => task.checked).length;
    const remaining = topics.length - decided;
    const selection = reviewed.length === 1 ? '1 topic selected' : `${reviewed.length} topics selected`;
    const progress = reviewed.length ? ` · ${checked} of ${tasks.length} tasks checked` : '';
    const undecided = remaining ? ` · ${remaining} ${remaining === 1 ? 'topic' : 'topics'} left to decide` : '';
    byId('checklist-status').textContent = selection + progress + undecided;
    byId('empty-checklist').hidden = reviewed.length > 0;
  }

  function focusHeading(heading) {
    heading.focus({ preventScroll: true });
    byId('study-controls').scrollIntoView({ block: 'start' });
  }

  function showTopic(index) {
    if (index < 0 || index >= topics.length) return;
    current = index;
    view = 'diagnostics';
    render();
    save();
    focusHeading(topics[current].heading);
  }

  function showPlan() {
    view = 'plan';
    render();
    save();
    focusHeading(byId('checklist-title'));
  }

  function advance() {
    if (current + 1 < topics.length) showTopic(current + 1);
    else showPlan();
  }

  function choose(choice) {
    topics[current].choice = choice;
    advance();
  }

  function prepareTopic(topic, index) {
    const quiz = topic.meta.textContent.split(' · ')[0];
    picker.add(new Option(`${quiz} · ${topic.heading.textContent}`, String(index)));
    topic.heading.tabIndex = -1;

    const card = document.createElement('article');
    card.className = 'topic plan-card';
    const header = document.createElement('div');
    header.className = 'plan-card-header';
    const title = document.createElement('h3');
    title.id = `plan-${topic.heading.id}`;
    title.textContent = topic.heading.textContent;
    card.setAttribute('aria-labelledby', title.id);

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'button';
    edit.textContent = 'See sample problems';
    edit.setAttribute('aria-label', `See sample problems for ${title.textContent}`);
    edit.addEventListener('click', () => showTopic(index));

    header.append(title, edit);
    topic.materials.querySelector('h4').remove();
    card.append(topic.meta.cloneNode(true), header, topic.materials);
    byId('plan-topics').append(card);
    topic.planCard = card;
  }

  restore();
  topics.forEach(prepareTopic);
  render();
  for (const id of ['study-controls', 'topic-picker', 'topic-status', 'topic-actions']) {
    byId(id).hidden = false;
  }

  picker.addEventListener('change', () => showTopic(Number(picker.value)));
  previous.addEventListener('click', () => showTopic(current - 1));
  next.addEventListener('click', advance);
  review.addEventListener('click', () => choose('review'));
  byId('mark-ready').addEventListener('click', () => choose('ready'));
  byId('open-diagnostics').addEventListener('click', () => showTopic(current));
  byId('open-plan').addEventListener('click', showPlan);
  byId('resume-topics').addEventListener('click', () => showTopic(current));
  byId('plan-topics').addEventListener('change', event => {
    if (event.target.name === 'task') {
      render();
      save();
    }
  });

  for (const link of document.querySelectorAll('.hero-links a[href^="#"]')) {
    const section = byId(link.hash.slice(1));
    link.addEventListener('click', () => { section.open = true; });
  }
})();
