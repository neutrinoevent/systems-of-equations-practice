(() => {
  function integer(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function pick(rng, values) {
    return values[integer(rng, 0, values.length - 1)];
  }

  function distinctPair(rng, values) {
    const first = pick(rng, values);
    return [first, pick(rng, values.filter(value => value !== first))];
  }

  function shuffle(rng, values) {
    const shuffled = [...values];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = integer(rng, 0, i);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function signed(rng, min, max) {
    return integer(rng, min, max) * pick(rng, [-1, 1]);
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function fraction(n, d = 1) {
    const divisor = gcd(n, d) * Math.sign(d);
    n /= divisor;
    d /= divisor;
    return d === 1 ? String(n) : `${n}/${d}`;
  }

  function pretty(value) {
    return String(value).replaceAll('-', '−');
  }

  function term(coefficient, variable) {
    return linear([[coefficient, variable]]);
  }

  function linear(terms) {
    const chunks = terms.filter(([coefficient]) => coefficient !== 0).map(([coefficient, variable = ''], index) => {
      const magnitude = Math.abs(coefficient);
      const body = `${variable && magnitude === 1 ? '' : magnitude}${variable}`;
      if (index === 0) return coefficient < 0 ? `−${body}` : body;
      return ` ${coefficient < 0 ? '−' : '+'} ${body}`;
    });
    return chunks.join('') || '0';
  }

  function equation(a, b, x, y, total) {
    return `${linear([[a, x], [b, y]])} = ${pretty(total)}`;
  }

  function readNumber(input) {
    const cleaned = input.trim().replaceAll('−', '-');
    if (cleaned.length > 48) return null;

    const ratio = cleaned.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (ratio) {
      const denominator = BigInt(ratio[2]);
      return denominator === 0n ? null : [BigInt(ratio[1]), denominator];
    }

    const decimal = cleaned.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
    if (!decimal || !(decimal[2] || decimal[3])) return null;
    const digits = decimal[3] ?? '';
    return [BigInt(decimal[1] + decimal[2] + digits), 10n ** BigInt(digits.length)];
  }

  function equals(actual, expected) {
    const [n, d] = readNumber(expected);
    return actual[0] * d === n * actual[1];
  }

  function readSimplified(input, variable) {
    const value = input.trim().replaceAll('−', '-').replace(/\s+([+\-])/g, '$1').replace(/([+\-])\s+/g, '$1').toLowerCase();
    if (!value || value.length > 48) return null;
    const parts = value.match(/[+-]?[^+-]+/g);
    if (!parts || parts.join('') !== value || parts.length > 2) return null;

    let coefficient;
    let constant;
    for (const part of parts) {
      if (part.endsWith(variable)) {
        if (coefficient) return null;
        const prefix = part.slice(0, -variable.length).trim();
        const factor = prefix.replace(/\s*[*·]$/, '');
        if (factor !== prefix && !/\d/.test(factor)) return null;
        coefficient = readNumber(factor === '' || factor === '+' || factor === '-' ? `${factor}1` : factor);
        if (!coefficient) return null;
      } else {
        if (constant) return null;
        constant = readNumber(part);
        if (!constant) return null;
      }
    }
    return [coefficient ?? [0n, 1n], constant ?? [0n, 1n]];
  }

  const reverseComparison = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' };

  function checkInequality(answer, input) {
    const match = input.trim().toLowerCase().match(/^(.+?)\s*(<=|>=|[<>≤≥])\s*(.+)$/);
    const error = { error: `Enter an inequality like ${answer.variable} >= -3/2, using <, <=, >, or >=.` };
    if (!match) return error;

    const [, left, operator, right] = match;
    const comparison = operator === '<=' ? '≤' : operator === '>=' ? '≥' : operator;
    const variableOnLeft = left.trim() === answer.variable;
    if (!variableOnLeft && right.trim() !== answer.variable) return error;

    const boundary = readNumber(variableOnLeft ? right : left);
    if (!boundary) return error;
    const oriented = variableOnLeft ? comparison : reverseComparison[comparison];
    return { correct: oriented === answer.comparison && equals(boundary, answer.value) };
  }

  function check(answer, inputs) {
    if (answer.type === 'choice') {
      return inputs[0] ? { correct: inputs[0] === answer.value } : { error: 'Choose an answer to continue.' };
    }
    if (answer.type === 'expression') {
      const terms = readSimplified(inputs[0], answer.variable);
      if (!terms) return { error: 'Enter a simplified expression with at most one variable term and one constant.' };
      return { correct: terms.every((value, index) => equals(value, answer.values[index])) };
    }
    if (answer.type === 'inequality') return checkInequality(answer, inputs[0]);

    const values = inputs.map(readNumber);
    if (values.some(value => !value)) return { error: 'Enter a number in each box. Integers, fractions, and exact decimals work.' };
    return { correct: values.every((value, index) => equals(value, answer.values[index])) };
  }

  Object.assign(globalThis.SATMath, { integer, pick, distinctPair, shuffle, signed, fraction, pretty, term, linear, equation, reverseComparison, check });
})();
