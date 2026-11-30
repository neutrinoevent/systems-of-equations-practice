(() => {
  const key = 'sat-math-trainer.progress.v1';
  const emptySkill = () => ({ worked: 0, firstTry: 0, solved: 0, revealed: 0 });
  const empty = () => ({ streak: 0, best: 0, skills: {} });
  const counter = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

  function createProgress(storage) {
    let state = empty();
    try {
      const saved = JSON.parse(storage?.getItem(key));
      if (saved) {
        state.streak = counter(saved.streak);
        state.best = counter(saved.best);
        for (const { id } of SATMath.skills) {
          const prior = saved.skills?.[id];
          if (prior) {
            state.skills[id] = Object.fromEntries(Object.keys(emptySkill()).map(field => [field, counter(prior[field])]));
          }
        }
      }
    } catch {
      // If storage is blocked or damaged, the current page still tracks practice.
    }

    function record(id, { first, firstTry, outcome }) {
      const stats = state.skills[id] ??= emptySkill();
      if (first) {
        stats.worked++;
        if (firstTry) {
          stats.firstTry++;
          state.streak++;
          state.best = Math.max(state.best, state.streak);
        } else {
          state.streak = 0;
        }
      }
      if (outcome) stats[outcome]++;
      try {
        storage?.setItem(key, JSON.stringify(state));
      } catch {
        // The session can continue with in-memory progress.
      }
    }

    function forSkill(id) {
      return state.skills[id] ?? emptySkill();
    }

    function totals() {
      const totals = emptySkill();
      for (const stats of Object.values(state.skills)) {
        for (const field of Object.keys(totals)) totals[field] += stats[field];
      }
      return { ...totals, streak: state.streak, best: state.best };
    }

    return { record, forSkill, totals };
  }

  SATMath.createProgress = createProgress;
})();
