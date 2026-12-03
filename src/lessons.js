(() => {
  SATMath.lessons = {
    expressions: {
      retry: 'Check that the multiplier reached every term in parentheses, then collect the variable terms and constants separately.',
      idea: 'Multiplying a group means multiplying every term inside it. Then combine terms that have the same variable part.',
      example: ['−2(3m − 4) + 5m', '−6m + 8 + 5m = −m + 8'],
      takeaway: 'A negative multiplier changes the signs of both products. Here, −2 times −4 is +8.',
    },
    equations: {
      retry: 'Substitute your value into both sides of the original equation. They should give the same result.',
      idea: 'Keep an equation balanced by doing the same operation to both sides.',
      example: ['7p − 4 = 3p + 8', '4p − 4 = 8', '4p = 12', 'p = 3'],
      takeaway: 'Subtract 3p from both sides, add 4 to both sides, then divide by 4.',
    },
    'equation-steps': {
      retry: 'Check that the new equation preserves equality. Look for an operation that was applied to only one side or only part of a term.',
      idea: 'Choose a move that removes a term and preserves equality. When you add or subtract, apply the same move to both sides.',
      example: ['5n + 3 = 2n + 15', '5n + 3 − 2n = 2n + 15 − 2n', '3n + 3 = 15'],
      takeaway: 'Subtracting 2n from both sides cancels it on the right and leaves 3n on the left. You can test whether two equations are equivalent by checking that they have the same solution.',
    },
    substitution: {
      retry: 'Check your values in both original equations. If one fails, revisit the substitution and distribute through the whole expression.',
      idea: 'Use substitution when one equation already gives a variable in terms of the other.',
      example: ['r = 2s + 1', 'r + s = 10', '(2s + 1) + s = 10', 's = 3, r = 7'],
      takeaway: 'Replace r in the second equation with 2s + 1. Solve for s, then use the first equation to find r.',
    },
    elimination: {
      retry: 'Check the signs of the terms you wanted to cancel. If you scaled an equation, scale its total as well.',
      idea: 'Scale one or both equations so that adding them cancels a variable.',
      example: ['2h + j = 7', '3h − 2j = 0', '4h + 2j = 14', '7h = 14', 'h = 2, j = 3'],
      takeaway: 'Double the first equation before adding it to the second. Once you know h, substitute it into either original equation.',
    },
    'solution-count': {
      retry: 'Compare the scale factor for each variable coefficient and for the constant. Which terms would cancel?',
      idea: 'Two lines can cross once, be parallel, or describe the same set of points.',
      example: ['2a + 3b = 8', '4a + 6b = 15'],
      takeaway: 'Doubling the first equation gives 4a + 6b = 16. The matching left sides and different totals mean no solution. A total of 16 would give infinitely many solutions.',
    },
    'word-problems': {
      retry: 'Put your values back into the story. Check both totals and make sure each value is in the box for its own item.',
      idea: 'State what each variable measures and turn each total into an equation.',
      example: ['2c + 3p = 18', '2c + 5p = 26'],
      takeaway: 'If c is the price of a cocoa and p the price of a plushie, subtract the first purchase from the second. The two extra plushies cost $8, so p = 4. Substituting gives c = 3.',
    },
    slope: {
      retry: 'Use the same point order for both subtractions, and divide the vertical change by the horizontal change.',
      idea: 'Slope measures how much the vertical coordinate changes per unit of horizontal change. Pick two points on the line and subtract their coordinates in the same order.',
      example: ['Points (−2, 4) and (2, 1)', 'Change in y = 1 − 4 = −3', 'Change in x = 2 − (−2) = 4', 'Slope = −3/4'],
      takeaway: 'The line drops three units for every four units you move to the right. That produces a negative slope.',
    },
    'linear-models': {
      retry: 'Check the units of the quantity the question asks for. The starting value is the output at zero, and the rate describes change per unit of input.',
      idea: 'In a linear model, the constant is the starting value and the coefficient of the input is the rate of change.',
      example: ['w = 90 − 6t', 'Start with 90 liters at t = 0.', 'Lose 6 liters each minute.'],
      takeaway: 'If w measures water in liters and t measures time in minutes, the slope has units of liters per minute. The intercept has units of liters.',
    },
    inequalities: {
      retry: 'Check the boundary value and the direction separately. Did you divide by a negative number?',
      idea: 'Isolate the variable as you would in an equation. Reverse the direction when multiplying or dividing both sides by a negative number.',
      example: ['−3n + 5 ≤ 14', '−3n ≤ 9', 'n ≥ −3'],
      takeaway: 'Dividing by −3 reverses ≤ to ≥. Now n = −3 and every larger value satisfy the original inequality.',
    },
    'factor-quadratics': {
      retry: 'Expand your choice. Check the sign of the constant and whether the cross-products add to the middle term.',
      idea: 'Use the leading, middle, and constant terms to identify the factors. For a leading coefficient of 1, the two constants in the factors add to the middle coefficient and multiply to the constant.',
      example: ['q² − 2q − 15', '(q − 5)(q + 3)'],
      takeaway: 'The numbers −5 and 3 have sum −2 and product −15. Distribute the factors to check all three terms.',
    },
    'solve-quadratics': {
      retry: 'Set each factor equal to zero, then compare the two values. Check whether the question asks for the larger or smaller one.',
      idea: 'Set the equation equal to zero and factor. If a product is zero, at least one factor is zero.',
      example: ['2r² − 5r − 3 = 0', '(2r + 1)(r − 3) = 0', 'r = −1/2 or r = 3'],
      takeaway: 'Solve the two linear equations 2r + 1 = 0 and r − 3 = 0. If the prompt asks for the larger solution, enter 3.',
    },
    'quadratic-vertex': {
      retry: 'Check what the question asks for. The input where the vertex occurs and the function value at that input are two different quantities.',
      idea: 'Vertex form shows where the squared term equals zero. At that input the function reaches its minimum if the leading coefficient is positive or its maximum if it is negative.',
      example: ['f(t) = −2(t − 3)² + 8', 'Vertex at t = 3', 'Maximum value f(3) = 8'],
      takeaway: 'The input at the vertex is 3 and the function value there is 8. Pay attention to which one the question asks for.',
    },
  };
})();
