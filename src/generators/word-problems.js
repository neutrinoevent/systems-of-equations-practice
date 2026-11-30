(() => {
  const { shops, admissions, variables, pick, distinctPair, integer, linear, equation } = SATMath;
  const dollars = cents => (cents / 100).toFixed(cents % 100 ? 2 : 0);
  const money = cents => '$' + dollars(cents);
  const items = (quantity, [singular, plural]) => `${quantity} ${quantity === 1 ? singular : plural}`;

  function purchases(rng, level) {
    const scene = pick(rng, shops);
    const [first, second] = distinctPair(rng, scene.items);
    const [x, y] = distinctPair(rng, variables);
    const [xPrice, yPrice] = distinctPair(rng, [2, 3, 4, 5, 6, 7, 8, 9]);
    const a = integer(rng, 1, 4);
    const b = integer(rng, 1, 5);
    const scale = level === 0 ? 1 : integer(rng, 2, 3);
    const c = a * scale + integer(rng, 1, 3);
    const d = b * scale;
    const firstTotal = a * xPrice + b * yPrice;
    const secondTotal = c * xPrice + d * yPrice;
    const firstEquation = equation(a, b, x, y, firstTotal);
    const secondEquation = equation(c, d, x, y, secondTotal);
    const difference = c - a * scale;
    const detail = scale === 1 ? 'Subtract the first equation from the second'
      : `Multiply the first equation by ${scale}, then subtract the result from the second`;
    return {
      prompt: 'Find the price of each item.',
      context: [
        `${scene.place}, ${items(a, first)} and ${items(b, second)} cost ${money(firstTotal * 100)} in total.`,
        `At the same prices, ${items(c, first)} and ${items(d, second)} cost ${money(secondTotal * 100)} in total.`,
      ],
      answer: { type: 'number', labels: [first[0], second[0]], values: [String(xPrice), String(yPrice)], suffix: 'dollars' },
      hint: 'Use a different variable for each unit price. Multiply each price by the quantity of that item to write an equation for each purchase.',
      steps: [
        `Let ${x} be the price of one ${first[0]} and ${y} the price of one ${second[0]}, in dollars. The two purchases give ${firstEquation} and ${secondEquation}.`,
        `${detail}. This gives ${linear([[difference, x]])} = ${difference * xPrice}, so ${x} = ${xPrice}.`,
        `Substitute ${xPrice} for ${x} in the first equation and solve for ${y}. One ${first[0]} costs ${money(xPrice * 100)}, and one ${second[0]} costs ${money(yPrice * 100)}.`,
      ],
    };
  }

  function ticketSales(rng, level) {
    const { event, items: [first, second] } = pick(rng, admissions);
    const [x, y] = distinctPair(rng, variables);
    const xPrice = integer(rng, 10, 16) * 100 + (level === 2 ? pick(rng, [25, 50, 75]) : 0);
    const yPrice = integer(rng, 4, 9) * 100 + (level === 2 ? pick(rng, [0, 25, 50, 75]) : 0);
    const xCount = integer(rng, 12, 60);
    const yCount = integer(rng, 12, 60);
    const count = xCount + yCount;
    const revenue = xPrice * xCount + yPrice * yCount;
    const difference = xPrice - yPrice;
    const remaining = revenue - yPrice * count;
    return {
      prompt: 'How many of each kind were sold?',
      context: [
        `For ${event}, each ${first[0]} costs ${money(xPrice)} and each ${second[0]} costs ${money(yPrice)}.`,
        `A total of ${count} were sold, bringing in ${money(revenue)}.`,
      ],
      answer: { type: 'number', labels: [first[1], second[1]], values: [String(xCount), String(yCount)] },
      hint: 'Write one equation for the total number sold and a second equation for total revenue. The two equations use the same variables.',
      steps: [
        `Let ${x} count the ${first[1]} and ${y} count the ${second[1]}. Then ${x} + ${y} = ${count} and ${dollars(xPrice)}${x} + ${dollars(yPrice)}${y} = ${dollars(revenue)}.`,
        `Replace ${y} with ${count} − ${x} in the revenue equation. Distribute and collect terms to get ${dollars(difference)}${x} = ${dollars(remaining)}.`,
        `Divide to get ${x} = ${xCount}. Then ${y} = ${count} − ${xCount} = ${yCount}.`,
      ],
    };
  }

  function wordProblems(rng, level) {
    if (level === 0 || (level === 1 && rng() < 0.5)) return purchases(rng, level);
    return ticketSales(rng, level);
  }

  Object.assign(SATMath, { wordProblems });
})();
