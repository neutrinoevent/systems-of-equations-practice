(() => {
  const { variables, pick, distinctPair, integer, signed, fraction, pretty, term, linear, equation } = SATMath;

  function pair(x, y, xValue, yValue, suffix = '') {
    return { type: 'number', labels: [x, y], values: [String(xValue), String(yValue)], suffix };
  }

  function substitution(rng, level) {
    const [x, y] = distinctPair(rng, variables);
    const slope = level === 0 ? 1 : signed(rng, 2, 5);
    const offset = signed(rng, 1, 9);
    const a = level === 0 ? 1 : signed(rng, 2, 4);
    const b = signed(rng, 1, 7);
    const sum = a * slope + b;
    const coefficient = level === 2 && Math.abs(sum) === 1 ? 2 * sum : sum || 2;
    const second = coefficient - a * slope;
    const numerator = coefficient * signed(rng, 1, 7) + (level === 2 ? 1 : 0);
    const total = numerator + a * offset;
    const yValue = fraction(numerator, coefficient);
    const xValue = fraction(slope * numerator + offset * coefficient, coefficient);
    const isolated = linear([[slope, y], [offset]]);
    const replacing = linear([[a, `(${isolated})`], [second, y]]);
    return {
      prompt: 'Solve the system by substitution.',
      equations: [`${x} = ${isolated}`, equation(a, second, x, y, total)],
      system: true,
      answer: pair(x, y, xValue, yValue),
      hint: `The first equation gives an expression for ${x}. Replace ${x} in the second equation with that expression.`,
      steps: [
        `Substitute ${isolated} for ${x} in the second equation to get ${replacing} = ${pretty(total)}.`,
        `Distribute, combine like terms, and subtract ${pretty(a * offset)} from both sides. This leaves ${term(coefficient, y)} = ${pretty(numerator)}.`,
        `Divide by ${pretty(coefficient)} to get ${y} = ${pretty(yValue)}.`,
        `Substitute in the first equation. The expression ${linear([[slope, `(${pretty(yValue)})`], [offset]])} equals ${pretty(xValue)}, so ${x} = ${pretty(xValue)}.`,
      ],
    };
  }

  function elimination(rng, level) {
    const [x, y] = distinctPair(rng, variables);
    const a = integer(rng, 2, 6);
    const b = integer(rng, 2, 5);
    const d = level === 0 ? -b : level === 1 ? b * signed(rng, 2, 3) : pick(rng, [b - 1, b + 1]) * pick(rng, [-1, 1]);
    const c = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5].filter(value => a * d !== b * value));
    const xSeed = signed(rng, 1, 8);
    const ySeed = signed(rng, 1, 8);
    const first = a * xSeed + b * ySeed;
    const second = c * xSeed + d * ySeed + (level === 2 ? 1 : 0);
    const determinant = a * d - b * c;
    const xValue = fraction(first * d - b * second, determinant);
    const yValue = fraction(a * second - first * c, determinant);

    const firstFactor = level === 0 ? 1 : level === 1 ? Math.abs(d / b) : Math.abs(d);
    const secondFactor = -firstFactor * b / d;
    const combinedCoefficient = a * firstFactor + c * secondFactor;
    const combinedTotal = first * firstFactor + second * secondFactor;
    const scale = level === 0 ? 'The coefficients are already opposites.'
      : `Multiply the first equation by ${firstFactor}${secondFactor === 1 ? '' : ` and the second by ${pretty(secondFactor)}`}.`;

    return {
      prompt: 'Solve the system by elimination.',
      equations: [equation(a, b, x, y, first), equation(c, d, x, y, second)],
      system: true,
      answer: pair(x, y, xValue, yValue),
      hint: level === 0
        ? `The ${y}-terms are opposites. What happens when you add the equations?`
        : `Make the coefficients of ${y} equal in magnitude and opposite in sign, then add the equations.`,
      steps: [
        `${scale} Add the equations to cancel the ${y}-terms. The result is ${term(combinedCoefficient, x)} = ${pretty(combinedTotal)}.`,
        `Divide both sides by ${pretty(combinedCoefficient)} to get ${x} = ${pretty(xValue)}.`,
        `Substitute into the first equation to get ${equation(a, b, `(${pretty(xValue)})`, y, first)}. Isolate ${y} to get ${y} = ${pretty(yValue)}.`,
      ],
    };
  }

  function solutionCount(rng, level) {
    const [x, y] = distinctPair(rng, variables);
    const parameter = pick(rng, variables.filter(v => v !== x && v !== y));
    const a = integer(rng, 1, 5);
    const b = signed(rng, 1, 6);
    const total = signed(rng, 2, 12);
    const scale = level === 0 ? integer(rng, 2, 3) : signed(rng, 2, 5);
    const choices = ['One solution', 'No solution', 'Infinitely many solutions'];
    const kind = pick(rng, level === 2 ? [1, 2] : [0, 1, 2]);
    const altered = scale * b + (b > 0 ? 1 : -1);
    const secondTotal = total * scale + (kind === 1 ? signed(rng, 1, 5) : 0);
    const scaled = equation(scale * a, scale * b, x, y, total * scale);
    const reason = [
      'The variable coefficients are not proportional, so the lines have different slopes and cross once.',
      'The variable coefficients match after scaling, but the constants differ. The lines are parallel and never meet.',
      'Scaling produces the second equation exactly. Both equations describe the same line.',
    ][kind];
    const right = level === 2 ? `${linear([[scale * a, x], [1, parameter + y]])} = ${pretty(secondTotal)}`
      : equation(scale * a, kind === 0 ? altered : scale * b, x, y, secondTotal);
    const prompt = level === 2
      ? `What value of ${parameter} gives the system ${choices[kind].toLowerCase()}?`
      : 'How many solutions does this system have?';

    return {
      prompt,
      equations: [equation(a, b, x, y, total), right],
      system: true,
      answer: level === 2 ? { type: 'number', labels: [parameter], values: [String(scale * b)] }
        : { type: 'choice', choices, value: choices[kind] },
      hint: `Compare the coefficients of ${x} first. Then compare what that same scale factor does to the other coefficient and the constant.`,
      steps: [
        `Multiply the first equation by ${pretty(scale)} to get ${scaled}.`,
        ...(level === 2 ? [`Match the coefficient of ${y} by setting ${parameter} = ${pretty(scale * b)}.`] : []),
        reason,
      ],
    };
  }

  Object.assign(SATMath, { substitution, elimination, solutionCount });
})();
