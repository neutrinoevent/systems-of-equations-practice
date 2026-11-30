(() => {
  SATMath.lessons = {
    expressions: {
      idea: 'Multiplying a group means multiplying every term inside it. Then combine terms that have the same variable part.',
      example: ['−2(3m − 4) + 5m', '−6m + 8 + 5m = −m + 8'],
      takeaway: 'A negative multiplier changes the signs of both products. Here, −2 times −4 is +8.',
    },
    equations: {
      idea: 'Keep an equation balanced by doing the same operation to both sides.',
      example: ['7p − 4 = 3p + 8', '4p − 4 = 8', '4p = 12', 'p = 3'],
      takeaway: 'Subtract 3p from both sides, add 4 to both sides, then divide by 4.',
    },
    'equation-steps': {
      idea: 'Choose a move that removes a term and preserves equality. When you add or subtract, apply the same move to both sides.',
      example: ['5n + 3 = 2n + 15', '5n + 3 − 2n = 2n + 15 − 2n', '3n + 3 = 15'],
      takeaway: 'Subtracting 2n from both sides cancels it on the right and leaves 3n on the left. You can test whether two equations are equivalent by checking that they have the same solution.',
    },
    substitution: {
      idea: 'Use substitution when one equation already gives a variable in terms of the other.',
      example: ['r = 2s + 1', 'r + s = 10', '(2s + 1) + s = 10', 's = 3, r = 7'],
      takeaway: 'Replace r in the second equation with 2s + 1. Solve for s, then use the first equation to find r.',
    },
    elimination: {
      idea: 'Scale one or both equations so that adding them cancels a variable.',
      example: ['2h + j = 7', '3h − 2j = 0', '4h + 2j = 14', '7h = 14', 'h = 2, j = 3'],
      takeaway: 'Double the first equation before adding it to the second. Once you know h, substitute it into either original equation.',
    },
    'solution-count': {
      idea: 'Two lines can cross once, be parallel, or describe the same set of points.',
      example: ['2a + 3b = 8', '4a + 6b = 15'],
      takeaway: 'Doubling the first equation gives 4a + 6b = 16. The matching left sides and different totals mean no solution. A total of 16 would give infinitely many solutions.',
    },
    'word-problems': {
      idea: 'State what each variable measures and turn each total into an equation.',
      example: ['2c + 3p = 18', '2c + 5p = 26'],
      takeaway: 'If c is the price of a cocoa and p the price of a plushie, subtract the first purchase from the second. The two extra plushies cost $8, so p = 4. Substituting gives c = 3.',
    },
  };
})();
