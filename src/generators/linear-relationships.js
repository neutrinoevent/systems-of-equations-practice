(() => {
  const { variables, models, pick, distinctPair, integer, signed, fraction, pretty, term, linear, shuffle, reverseComparison } = SATMath;

  function slope(rng, level) {
    const rise = level === 0 ? integer(rng, -4, 4) : signed(rng, 1, 5);
    const run = level === 0 ? 1 : pick(rng, [2, 3, 4, 5].filter(value => rise % value !== 0));
    const x1 = integer(rng, -5, Math.min(1, 5 - run));
    const x2 = x1 + run;
    const y1 = integer(rng, Math.max(-5, -5 - rise), Math.min(5, 5 - rise));
    const y2 = y1 + rise;
    const points = [[x1, y1], [x2, y2]];
    const tabular = level === 1;
    const [x, y] = tabular ? distinctPair(rng, variables) : ['x', 'y'];
    const value = fraction(rise, run);
    return {
      prompt: tabular ? `What is the rate of change of ${y} with respect to ${x}?` : 'What is the slope of the line?',
      ...(tabular
        ? { table: { headers: [x, y], rows: [...points, [x2 + run, y2 + rise]] } }
        : { graph: { points } }),
      answer: { type: 'number', labels: ['Slope'], values: [value] },
      hint: `Find the change in ${y} and divide by the change in ${x}. Use the same point order for both differences.`,
      steps: [
        `Use the points (${pretty(x1)}, ${pretty(y1)}) and (${pretty(x2)}, ${pretty(y2)}).`,
        `The change in ${y} is ${pretty(y2)} − (${pretty(y1)}) = ${pretty(rise)}. The change in ${x} is ${pretty(x2)} − (${pretty(x1)}) = ${run}.`,
        `Divide the change in ${y} by the change in ${x}. The slope is ${pretty(value)}.`,
      ],
    };
  }

  function linearModels(rng, level) {
    const model = pick(rng, level === 0 ? models.filter(model => model.direction === 1) : models);
    const { setting, measure, units, interval, intervals, direction } = model;
    const [x, y] = distinctPair(rng, variables);
    const amount = integer(rng, 2, 8);
    const intercept = direction > 0 ? integer(rng, 10, 48) : integer(rng, 80, 120);
    const rate = direction * amount;
    const expression = linear([[rate, x], [intercept]]);
    const context = [
      setting,
      `In the model, ${y} is the ${measure} in ${units}, and ${x} is the number of ${intervals} elapsed.`,
    ];
    const equations = [`${y} = ${expression}`];

    if (level === 2) {
      const time = integer(rng, 2, 9);
      const goal = rate * time + intercept;
      const difference = goal - intercept;
      return {
        prompt: `How many ${intervals} have elapsed when the ${measure} is ${goal} ${units}?`,
        context,
        equations,
        answer: { type: 'number', labels: [intervals], values: [String(time)] },
        hint: `The target is a value of ${y}. Substitute it for ${y} and isolate ${x}.`,
        steps: [
          `Substitute ${goal} for ${y}. The equation becomes ${expression} = ${goal}.`,
          `Subtract the starting value of ${intercept} from both sides to get ${term(rate, x)} = ${pretty(difference)}.`,
          `Divide by the rate, ${pretty(rate)}, to get ${x} = ${time}. This means ${time} ${intervals} have elapsed.`,
        ],
      };
    }

    const askRate = pick(rng, [true, false]);
    const descriptions = [
      `The ${measure} increases by ${amount} ${units} per ${interval}.`,
      `The ${measure} decreases by ${amount} ${units} per ${interval}.`,
      `The starting value is ${intercept} ${units}.`,
      `The starting value is ${amount} ${units}.`,
    ];
    const value = descriptions[askRate ? (rate > 0 ? 0 : 1) : 2];
    return {
      prompt: `What does ${pretty(askRate ? rate : intercept)} represent in the model?`,
      context,
      equations,
      answer: { type: 'choice', choices: shuffle(rng, descriptions), value },
      hint: `The constant shows the value at ${x} = 0. The coefficient of ${x} shows how much ${y} changes when ${x} increases by 1.`,
      steps: [
        `At ${x} = 0, the variable term is 0, so the starting value is ${intercept} ${units}.`,
        `Increasing ${x} by 1 changes ${y} by ${pretty(rate)}. ${descriptions[rate > 0 ? 0 : 1]}`,
      ],
    };
  }

  function inequalities(rng, level) {
    const v = pick(rng, variables);
    const comparison = pick(rng, ['<', '≤', '>', '≥']);
    const coefficient = level === 0 ? integer(rng, 2, 6) : level === 1 ? -integer(rng, 2, 6) : signed(rng, 2, 5);
    const rightCoefficient = level === 2 ? signed(rng, 1, 5) : 0;
    const leftCoefficient = coefficient + rightCoefficient;
    const constant = signed(rng, 1, 8);
    const target = coefficient * signed(rng, 1, 7) + (level === 2 ? 1 : 0);
    const total = target + constant;
    const bound = fraction(target, coefficient);
    const answerComparison = coefficient < 0 ? reverseComparison[comparison] : comparison;
    const line = `${term(coefficient, v)} ${comparison} ${pretty(target)}`;
    const steps = [];
    if (rightCoefficient) {
      steps.push(`Subtract ${term(rightCoefficient, v)} from both sides. This leaves ${linear([[coefficient, v], [constant]])} ${comparison} ${pretty(total)}.`);
    }
    steps.push(
      `Subtract ${pretty(constant)} from both sides to get ${line}.`,
      `Divide by ${pretty(coefficient)}. ${coefficient < 0 ? 'Dividing by a negative reverses the inequality' : 'Dividing by a positive keeps the direction'}, giving ${v} ${answerComparison} ${pretty(bound)}.`,
    );
    return {
      prompt: `Solve the inequality for ${v}.`,
      equations: [`${linear([[leftCoefficient, v], [constant]])} ${comparison} ${linear([[rightCoefficient, v], [total]])}`],
      answer: { type: 'inequality', variable: v, comparison: answerComparison, value: bound },
      hint: 'Use the same operations on both sides. Reverse the inequality when multiplying or dividing both sides by a negative number.',
      steps,
    };
  }

  Object.assign(SATMath, { slope, linearModels, inequalities });
})();
