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

  function equationSteps(rng, level) {
    const v = pick(rng, variables);
    const a = signed(rng, 2, 7);
    const b = signed(rng, 1, 9);
    const root = signed(rng, 1, 8);
    const left = (coefficient, constant) => linear([[coefficient, v], [constant]]);
    const line = (coefficient, constant, total) => `${left(coefficient, constant)} = ${pretty(total)}`;
    let prompt, original, correct, distractors, hint, steps;

    if (level === 0) {
      const target = a * root;
      const total = target + b;
      const operation = b > 0 ? `subtract ${b} from` : `add ${-b} to`;
      original = line(a, b, total);
      prompt = `Which equation results when you ${operation} both sides?`;
      correct = line(a, 0, target);
      distractors = [line(a, 0, total), line(a, 0, total + b), line(a, 0, target - b)];
      hint = 'Apply the same operation to the numbers on both sides of the equal sign.';
      steps = [
        `To cancel ${pretty(b)} on the left, ${operation} both sides. The left side becomes ${term(a, v)}.`,
        `The same operation changes ${pretty(total)} on the right to ${pretty(target)}, giving ${correct}.`,
      ];
    } else if (level === 1) {
      const total = a * (root + b);
      original = `${pretty(a)}(${left(1, b)}) = ${pretty(total)}`;
      prompt = 'Which equation results from distributing the factor on the left?';
      correct = line(a, a * b, total);
      distractors = [line(a, b, total), line(a, -a * b, total), line(1, a * b, total)];
      hint = `Multiply ${pretty(a)} by each term in the parentheses. Pay attention to the sign of each product.`;
      steps = [
        `Multiplying ${v} by ${pretty(a)} gives ${term(a, v)}. Multiplying ${pretty(b)} by ${pretty(a)} gives ${pretty(a * b)}.`,
        `Write the two products on the left and keep the right side as it is. This gives ${correct}.`,
      ];
    } else {
      const c = pick(rng, [-5, -3, -2, 2, 3, 5].filter(value => value !== a));
      const total = (a - c) * root + b;
      original = `${left(a, b)} = ${left(c, total)}`;
      prompt = 'Which equation removes the variable term on the right while keeping the equation balanced?';
      correct = line(a - c, b, total);
      distractors = [line(a + c, b, total), line(a, b, total), line(a - c, b, total - c)];
      hint = `Subtract ${term(c, v)} from both sides. Combine the variable terms on the left.`;
      steps = [
        `Subtract ${term(c, v)} from both sides. The variable terms cancel on the right, leaving ${pretty(total)}.`,
        `On the left, ${pretty(a)} − (${pretty(c)}) = ${pretty(a - c)}, so the equation becomes ${correct}.`,
      ];
    }

    const choices = [correct, ...distractors];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = integer(rng, 0, i);
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return { prompt, equations: [original], answer: { type: 'choice', choices, value: correct }, hint, steps };
  }

  Object.assign(SATMath, { expressions, linearEquations, equationSteps });
})();
