const { test } = require('node:test');
const assert = require('node:assert/strict');

require('../src/banks.js');
require('../src/math.js');
require('../src/generators/foundations.js');
require('../src/generators/systems.js');
require('../src/generators/word-problems.js');
require('../src/generators/linear-relationships.js');
require('../src/generators/quadratics.js');
require('../src/generators/index.js');

const { generate, levels, skills, check } = globalThis.SATMath;

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function numeric(value) {
  const [numerator, denominator = '1'] = value.split('/');
  return Number(numerator) / Number(denominator);
}

function evaluate(expression, bindings) {
  const terms = expression.replaceAll('−', '-').replaceAll(' ', '').match(/[+-]?\d*[a-z]?/g).filter(Boolean);
  return terms.reduce((sum, term) => {
    const variable = term.match(/[a-z]$/)?.[0];
    if (!variable) return sum + Number(term);
    const prefix = term.slice(0, -1);
    const coefficient = prefix === '' || prefix === '+' ? 1 : prefix === '-' ? -1 : Number(prefix);
    return sum + coefficient * bindings[variable];
  }, 0);
}

function satisfies(equations, bindings) {
  for (const equation of equations) {
    const [left, right] = equation.split(' = ');
    assert.ok(Math.abs(evaluate(left, bindings) - evaluate(right, bindings)) < 1e-9, equation);
  }
}

function equationDifference(line, bindings) {
  const [left, right] = line.split(' = ');
  const group = left.match(/^(.+?)\((.+?)\)$/);
  const total = group
    ? evaluate(group[1], bindings) * evaluate(group[2], bindings)
    : evaluate(left, bindings);
  return total - evaluate(right, bindings);
}

function quadraticAt(expression, variable, value) {
  const bindings = { [variable]: value };
  const product = expression.match(/^\((.+)\)\((.+)\)$/);
  if (product) return evaluate(product[1], bindings) * evaluate(product[2], bindings);

  const vertexForm = expression.match(/^(.*?)\((.+)\)²(.*)$/);
  if (vertexForm) {
    const [, multiplier, squared, constant] = vertexForm;
    const coefficient = multiplier === '' ? 1 : multiplier === '−' ? -1 : Number(multiplier.replace('−', '-'));
    return coefficient * evaluate(squared, bindings) ** 2 + evaluate(constant, bindings);
  }

  const square = variable === 'q' ? 'r' : 'q';
  return evaluate(expression.replace(`${variable}²`, square), { ...bindings, [square]: value * value });
}

for (const skill of skills) {
  test(`${skill.title} generates valid, varied problems at every level`, () => {
    for (const level of levels.keys()) {
      const rng = seeded(7361 + level);
      const variants = new Set();
      for (let i = 0; i < 250; i++) {
        const problem = generate(skill.id, level, rng);
        const { answer, equations, context, graph, table, prompt } = problem;
        variants.add(JSON.stringify([equations, context, graph, table]));
        assert.ok(problem.hint && problem.steps.length >= 2);
        if (skill.id === 'factor-quadratics') {
          const expression = equations[0];
          const variable = expression.match(/[a-z]/)[0];
          const matches = answer.choices.filter(choice => [-1, 0, 1].every(value =>
            quadraticAt(expression, variable, value) === quadraticAt(choice, variable, value),
          ));
          assert.deepEqual(matches, [answer.value]);
          assert.equal(new Set(answer.choices).size, 4);
          assert.deepEqual(check(answer, [answer.value]), { correct: true });
          continue;
        }
        if (skill.id === 'solve-quadratics') {
          const [left, right] = equations[0].split(' = ');
          const variable = left.match(/[a-z]/)[0];
          const at = value => quadraticAt(left, variable, value) - evaluate(right, {});
          const root = numeric(answer.values[0]);
          assert.ok(Math.abs(at(root)) < 1e-9);
          const axis = (at(-1) - at(1)) / (2 * (at(-1) + at(1) - 2 * at(0)));
          assert.equal(root > axis, prompt.includes('larger'));
          assert.deepEqual(check(answer, answer.values), { correct: true });
          continue;
        }
        if (skill.id === 'quadratic-vertex') {
          const [name, expression] = equations[0].split(' = ');
          const variable = name.match(/\(([a-z])\)/)[1];
          const at = value => quadraticAt(expression, variable, value);
          const curvature = at(1) + at(-1) - 2 * at(0);
          const axis = (at(-1) - at(1)) / (2 * curvature);
          assert.equal(curvature > 0, prompt.includes('minimum'));
          const expected = level === 2 ? at(axis) : axis;
          assert.ok(Math.abs(numeric(answer.values[0]) - expected) < 1e-9);
          assert.ok(Math.abs(at(axis + 1) - at(axis - 1)) < 1e-9);
          assert.deepEqual(check(answer, answer.values), { correct: true });
          continue;
        }
        if (skill.id === 'slope') {
          const [first, ...otherPoints] = graph?.points ?? table.rows;
          for (const [x, y] of otherPoints) {
            assert.ok(x > first[0]);
            assert.equal(numeric(answer.values[0]), (y - first[1]) / (x - first[0]));
          }
          if (graph) assert.ok(graph.points.flat().every(coordinate => Math.abs(coordinate) <= 5));
          assert.deepEqual(check(answer, answer.values), { correct: true });
          continue;
        }
        if (skill.id === 'linear-models') {
          const [, rateText, interceptText] = equations[0].replaceAll('−', '-').match(/= (-?\d+)[a-z] \+ (\d+)$/);
          const rate = Number(rateText);
          const intercept = Number(interceptText);
          if (answer.type === 'choice') {
            const asked = Number(prompt.replace('−', '-').match(/-?\d+/)[0]);
            const wording = asked === intercept ? `The starting value is ${intercept} `
              : `${rate < 0 ? 'decreases' : 'increases'} by ${Math.abs(rate)} `;
            assert.ok(answer.value.includes(wording));
            assert.deepEqual(answer.choices.filter(choice => choice.includes(wording)), [answer.value]);
          } else {
            const goal = Number(prompt.match(/ is (\d+) /)[1]);
            assert.ok(goal > 0);
            assert.equal(goal, intercept + rate * numeric(answer.values[0]));
            assert.deepEqual(check(answer, answer.values), { correct: true });
          }
          continue;
        }
        if (skill.id === 'inequalities') {
          const [, left, comparison, right] = equations[0].match(/^(.*) ([<>≤≥]) (.*)$/);
          const at = (expression, value) => evaluate(expression, { [answer.variable]: value });
          const constant = at(left, 0) - at(right, 0);
          const coefficient = at(left, 1) - at(right, 1) - constant;
          const [numerator, denominator = 1] = answer.value.split('/').map(Number);
          assert.equal(coefficient * numerator + constant * denominator, 0);
          const relation = {
            '<': value => value < 0, '≤': value => value <= 0,
            '>': value => value > 0, '≥': value => value >= 0,
          };
          for (const offset of [-1, 0, 1]) {
            assert.equal(relation[comparison](coefficient * offset), relation[answer.comparison](offset));
          }
          assert.deepEqual(check(answer, [`${answer.variable} ${answer.comparison} ${answer.value}`]), { correct: true });
          continue;
        }
        if (answer.type === 'choice') {
          assert.ok(answer.choices.includes(answer.value));
          assert.equal(new Set(answer.choices).size, answer.choices.length);
          assert.deepEqual(check(answer, [answer.value]), { correct: true });
          if (skill.id === 'equation-steps') {
            const [equation] = equations;
            const variable = equation.match(/[a-z]/)[0];
            const offset = equationDifference(equation, { [variable]: 0 });
            const slope = equationDifference(equation, { [variable]: 1 }) - offset;
            const root = -offset / slope;
            assert.deepEqual(answer.choices.filter(choice => equationDifference(choice, { [variable]: root }) === 0), [answer.value]);
            continue;
          }
          const [first, second] = equations;
          const [x, y] = first.match(/[a-z]/g);
          const a = evaluate(first.split(' = ')[0], { [x]: 1, [y]: 0 });
          const b = evaluate(first.split(' = ')[0], { [x]: 0, [y]: 1 });
          const c = evaluate(second.split(' = ')[0], { [x]: 1, [y]: 0 });
          const d = evaluate(second.split(' = ')[0], { [x]: 0, [y]: 1 });
          const right1 = evaluate(first.split(' = ')[1], {});
          const right2 = evaluate(second.split(' = ')[1], {});
          assert.equal(answer.value, a * d !== b * c ? 'One solution'
            : right1 * c === right2 * a ? 'Infinitely many solutions' : 'No solution');
        } else if (answer.type === 'expression') {
          const [coefficient, constant] = answer.values;
          const match = equations[0].match(/^(.+?)\((.+?)\)(.*)$/);
          for (const value of [-3, 0, 5]) {
            const bindings = { [answer.variable]: value };
            const expanded = evaluate(match[1], bindings) * evaluate(match[2], bindings) + evaluate(match[3], bindings);
            assert.equal(expanded, numeric(coefficient) * value + numeric(constant));
          }
        } else {
          assert.deepEqual(check(answer, answer.values), { correct: true });
          if (skill.id === 'solution-count') {
            const [first, second] = equations;
            const [x, y] = first.match(/[a-z]/g);
            const yTerm = answer.labels[0] + y;
            const [firstLeft, firstRight] = first.split(' = ');
            const coefficient = Number(answer.values[0]);
            const replacement = `${coefficient < 0 ? ' − ' : ' + '}${Math.abs(coefficient)}${y}`;
            const [secondLeft, secondRight] = second.replace(` + ${yTerm}`, replacement).split(' = ');
            const a = evaluate(firstLeft, { [x]: 1, [y]: 0 });
            const c = evaluate(secondLeft, { [x]: 1, [y]: 0 });
            const b = evaluate(firstLeft, { [x]: 0, [y]: 1 });
            const d = evaluate(secondLeft, { [x]: 0, [y]: 1 });
            assert.equal(a * d, b * c);
            const sameLine = evaluate(firstRight, {}) * c === evaluate(secondRight, {}) * a;
            assert.equal(sameLine, problem.prompt.includes('infinitely many'));
          } else if (equations) {
            satisfies(equations, Object.fromEntries(answer.labels.map((label, index) => [label, numeric(answer.values[index])])));
          } else if (answer.suffix === 'dollars') {
            const [price1, price2] = answer.values.map(Number);
            for (const sentence of context) {
              const [quantity1, quantity2, total] = sentence.match(/\d+/g).map(Number);
              assert.equal(quantity1 * price1 + quantity2 * price2, total);
            }
          } else {
            const [price1, price2] = context[0].match(/\d+(?:\.\d+)?/g).map(Number);
            const [count, revenue] = context[1].match(/\d+(?:\.\d+)?/g).map(Number);
            const [first, second] = answer.values.map(Number);
            assert.equal(first + second, count);
            assert.equal(first * price1 + second * price2, revenue);
          }
        }
      }
      assert.ok(variants.size > 45);
    }
  });
}

test('number answers accept equivalent fractions and decimals exactly', () => {
  const answer = { type: 'number', values: ['-3/4', '2'] };
  assert.deepEqual(check(answer, ['−.750', '+4/2']), { correct: true });
  assert.deepEqual(check(answer, ['3/-4', '2.']), { correct: true });
  assert.deepEqual(check(answer, ['-0.75000000001', '2']), { correct: false });
  assert.ok(check(answer, ['1/0', '2']).error);
  assert.ok(check(answer, ['3 dollars', '2']).error);
});

test('simplified answers accept reordered terms and require distribution and collection', () => {
  const answer = { type: 'expression', variable: 'm', values: ['-3', '2'] };
  assert.deepEqual(check(answer, ['2 − 3m']), { correct: true });
  assert.deepEqual(check(answer, ['-6/2*m+2']), { correct: true });
  assert.deepEqual(check(answer, ['-3m']), { correct: false });
  assert.ok(check(answer, ['-(3m-2)']).error);
  assert.ok(check(answer, ['-2m-m+2']).error);
  assert.ok(check(answer, ['*m']).error);
});

test('inequality answers preserve the boundary, direction, and strictness', () => {
  const answer = { type: 'inequality', variable: 'r', comparison: '≥', value: '-3/4' };
  for (const input of ['r >= -0.75', 'r≥−3/4', '-6/8 <= R']) {
    assert.deepEqual(check(answer, [input]), { correct: true });
  }
  for (const input of ['r < -3/4', 'r > -3/4', 'r >= -.74']) {
    assert.deepEqual(check(answer, [input]), { correct: false });
  }
  for (const input of ['1 < r < 5', 'r >= 1/0', 'r>=r', 'q >= -3/4', '']) {
    assert.ok(check(answer, [input]).error);
  }
});
