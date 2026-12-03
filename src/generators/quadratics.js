(() => {
  const { variables, pick, distinctPair, integer, signed, fraction, pretty, term, linear, shuffle } = SATMath;
  const offsets = [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7];

  function factoredQuadratic(rng, level) {
    const variable = pick(rng, variables);
    const a = level === 2 ? integer(rng, 2, 4) : 1;
    const b = level === 0 ? integer(rng, 1, 7) : pick(rng, offsets.filter(value => level === 1 || value % a !== 0));
    const c = pick(rng, offsets.filter(value =>
      (level !== 0 || value > 0) && Math.abs(a * value) !== Math.abs(b),
    ));
    return { variable, a, b, c };
  }

  function polynomial(a, b, c, variable) {
    return linear([[a, `${variable}²`], [b, variable], [c]]);
  }

  function factors(a, b, c, variable) {
    return `(${linear([[a, variable], [b]])})(${linear([[1, variable], [c]])})`;
  }

  function factorQuadratics(rng, level) {
    const { variable, a, b, c } = factoredQuadratic(rng, level);
    const middle = a * c + b;
    const constant = b * c;
    const expanded = polynomial(a, middle, constant, variable);
    const value = factors(a, b, c, variable);
    const choices = shuffle(rng, [
      value,
      factors(a, -b, c, variable),
      factors(a, b, -c, variable),
      factors(a, -b, -c, variable),
    ]);
    const shape = a === 1 ? `Find two numbers that multiply to ${pretty(constant)} and add to ${pretty(middle)}.`
      : 'Multiply the outer and inner terms of each choice. Their sum must be the middle term.';
    return {
      prompt: 'Which expression is equivalent to the quadratic?',
      equations: [expanded],
      answer: { type: 'choice', choices, value },
      hint: shape,
      steps: [
        a === 1 ? `${pretty(b)} and ${pretty(c)} multiply to ${pretty(constant)} and add to ${pretty(middle)}.`
          : `The cross-products in ${value} are ${term(a * c, variable)} and ${term(b, variable)}. They add to ${term(middle, variable)}.`,
        `The leading terms multiply to ${term(a, variable + '²')} and the constants multiply to ${pretty(constant)}. So ${value} expands to ${expanded}.`,
      ],
    };
  }

  function solveQuadratics(rng, level) {
    const { variable, a, b, c } = factoredQuadratic(rng, level);
    const middle = a * c + b;
    const constant = b * c;
    const expanded = polynomial(a, middle, constant, variable);
    const product = factors(a, b, c, variable);
    const shift = level === 1 ? signed(rng, 1, 9) : 0;
    const first = fraction(-b, a);
    const second = String(-c);
    const order = pick(rng, ['larger', 'smaller']);
    const firstIsLarger = -b > -c * a;
    const root = (order === 'larger') === firstIsLarger ? first : second;
    return {
      prompt: `What is the ${order} solution for ${variable}?`,
      equations: [level === 0 ? `${product} = 0`
        : `${polynomial(a, middle, constant + shift, variable)} = ${pretty(shift)}`],
      answer: { type: 'number', labels: [`${order === 'larger' ? 'Larger' : 'Smaller'} solution`], values: [root] },
      hint: level === 0 ? 'A product is zero when at least one factor equals zero.'
        : 'Set one side equal to zero. Factor the other side and set each factor equal to zero.',
      steps: [
        ...(shift ? [`Subtract ${pretty(shift)} from both sides to get ${expanded} = 0.`] : []),
        ...(level > 0 ? [`Factor the quadratic to get ${product} = 0.`] : []),
        `Set each factor equal to zero. The first gives ${variable} = ${pretty(first)}, and the second gives ${variable} = ${pretty(second)}.`,
        `The ${order} of those values is ${pretty(root)}.`,
      ],
    };
  }

  function quadraticVertex(rng, level) {
    const [variable, name] = distinctPair(rng, variables);
    const a = signed(rng, 1, 4);
    const h = signed(rng, 1, 5);
    const k = signed(rng, 1, 12);
    const b = level === 2 ? pick(rng, [-9, -7, -5, -3, 3, 5, 7, 9]) : -2 * a * h;
    const c = level === 2 ? signed(rng, 1, 12) : a * h * h + k;
    const vertexInput = fraction(-b, 2 * a);
    const vertexOutput = fraction(4 * a * c - b * b, 4 * a);
    const extremum = a > 0 ? 'minimum' : 'maximum';
    const expression = level === 0
      ? linear([[a, `(${linear([[1, variable], [-h]])})²`], [k]])
      : polynomial(a, b, c, variable);

    return {
      prompt: level === 2 ? `What is the ${extremum} value of ${name}?`
        : `At what value of ${variable} does ${name} reach its ${extremum}?`,
      equations: [`${name}(${variable}) = ${expression}`],
      answer: {
        type: 'number',
        labels: [level === 2 ? `${extremum === 'minimum' ? 'Minimum' : 'Maximum'} value` : variable],
        values: [level === 2 ? vertexOutput : vertexInput],
      },
      hint: level === 0 ? 'What input makes the squared term equal zero?'
        : 'For a quadratic in standard form, divide the negative of the linear coefficient by twice the leading coefficient to find the vertex input.',
      steps: [
        level === 0
          ? `The squared term equals zero when ${variable} = ${pretty(h)}. That is the input at the vertex.`
          : `Divide the negative of the linear coefficient by twice the leading coefficient. This gives ${variable} = ${pretty(-b)}/(${pretty(2 * a)}) = ${pretty(vertexInput)}.`,
        `The leading coefficient is ${pretty(a)}, so the parabola opens ${a > 0 ? 'upward' : 'downward'} and the vertex gives the ${extremum}.`,
        ...(level === 2 ? [`Substitute ${variable} = ${pretty(vertexInput)} into the function. The ${extremum} value is ${pretty(vertexOutput)}.`] : []),
      ],
    };
  }

  Object.assign(SATMath, { factorQuadratics, solveQuadratics, quadraticVertex });
})();
