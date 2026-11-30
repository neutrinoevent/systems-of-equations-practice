(() => {
  const levels = ['Foundations', 'Standard', 'Stretch'];
  const skills = [
    { id: 'expressions', group: 'Algebra foundations', title: 'Simplify expressions', generate: SATMath.expressions },
    { id: 'equations', group: 'Algebra foundations', title: 'Solve linear equations', generate: SATMath.linearEquations },
    { id: 'equation-steps', group: 'Algebra foundations', title: 'Choose the next step', generate: SATMath.equationSteps },
    { id: 'substitution', group: 'Systems of equations', title: 'Substitution', generate: SATMath.substitution },
    { id: 'elimination', group: 'Systems of equations', title: 'Elimination', generate: SATMath.elimination },
    { id: 'solution-count', group: 'Systems of equations', title: 'Number of solutions', generate: SATMath.solutionCount },
    { id: 'word-problems', group: 'Systems of equations', title: 'Word problems', generate: SATMath.wordProblems },
  ];

  function generate(scope, level, rng = Math.random) {
    const skill = skills.find(item => item.id === scope) ?? SATMath.pick(rng, skills);
    return { skill, ...skill.generate(rng, level) };
  }

  Object.assign(SATMath, { levels, skills, generate });
})();
