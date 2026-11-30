(() => {
  const { variables, pick, integer, signed, term, linear, pretty, fraction } = SATMath;

  function expressions(rng, level) {
    const v = pick(rng, variables);
    const multiplier = level === 0 ? integer(rng, 2, 5) : signed(rng, 2, 6);
    const inside = level === 0 ? 1 : integer(rng, 2, 5);
    const offset = signed(rng, 1, 8);
    const other = level === 2 ? signed(rng, 1, 9) : 0;
    const outside = level === 0 ? integer(rng, 1, 5) : signed(rng, 1, 9);
    const group = `${pretty(multiplier)}(${linear([[inside, v], [offset]])})`;
    const tail = linear([[outside, v], [other]]);
    const operator = tail.startsWith('−') ? ` − ${tail.slice(1)}` : ` + ${tail}`;
    const coefficient = multiplier * inside + outside;
    const constant = multiplier * offset + other;
    const expanded = linear([[multiplier * inside, v], [multiplier * offset], [outside, v], [other]]);
    const simplified = linear([[coefficient, v], [constant]]);
    return {
      prompt: 'Expand and combine like terms.',
      equations: [group + operator],
      answer: { type: 'expression', variable: v, values: [String(coefficient), String(constant)] },
      hint: 'Multiply each term inside the parentheses by the number outside, then group terms with the same variable.',
      steps: [
        `Distribute ${pretty(multiplier)} to both terms inside the parentheses. This gives ${expanded}.`,
        `Combine the ${v}-terms and combine the constants. The result is ${simplified}.`,
      ],
    };
  }

  function linearEquations(rng, level) {
    const v = pick(rng, variables);
    const answer = signed(rng, 1, 9);
    const a = signed(rng, 2, 9);
    const b = signed(rng, 1, 12);
    const c = level === 0 ? 0 : pick(rng, [a - 3, a - 2, a + 2, a + 3].filter(value => value !== 0));
    const difference = a - c;
    const target = difference * answer + (level === 2 ? pick(rng, [-1, 1]) : 0);
    const total = b + target;
    const result = fraction(target, difference);
    const steps = [];
    if (c !== 0) steps.push(`Subtract ${term(c, v)} from both sides to get ${linear([[difference, v], [b]])} = ${pretty(total)}.`);
    steps.push(`Subtract ${pretty(b)} from both sides to get ${term(difference, v)} = ${pretty(target)}.`);
    steps.push(`Divide both sides by ${pretty(difference)}. This gives ${v} = ${pretty(result)}.`);

    return {
      prompt: `Solve for ${v}.`,
      equations: [`${linear([[a, v], [b]])} = ${linear([[c, v], [total]])}`],
      answer: { type: 'number', labels: [v], values: [result] },
      hint: c === 0
        ? 'Undo addition or subtraction first. Apply the same operation to both sides.'
        : `Move the ${v}-terms to one side before isolating the variable.`,
      steps,
    };
  }

  Object.assign(SATMath, { expressions, linearEquations });
})();
