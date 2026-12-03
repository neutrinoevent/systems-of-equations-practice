# SAT Math Trainer

An offline browser trainer by **Alexander Nichols, Old Dominion University**. Practice algebra foundations, systems of equations, linear relationships, and quadratics through generated problems, hints, and worked solutions.

## Start practicing on Windows or macOS

1. On GitHub, select **Code**, then **Download ZIP**. If you received a ZIP from your instructor, use that file.
2. Extract the entire ZIP and open the extracted folder in File Explorer or Finder. Keep `index.html` and the `src` folder together.
3. Double-click `index.html` to open it in a current version of Chrome, Edge, Firefox, or Safari.

The trainer runs offline after you download it. You can use it without installing anything or signing in.

### If your browser restricts local files

If you already have Python 3, open a terminal in the extracted project folder and run the command for your computer.

**Windows**

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1
```

**macOS**

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the trainer in your browser](http://127.0.0.1:8000). Keep the terminal open while practicing. Press **Ctrl+C** in the terminal when you’re done. To keep access to your saved progress, use the same browser profile and open the trainer the same way each time.

## What to practice

| Skill | Practice |
| --- | --- |
| Simplify expressions | Distribute through parentheses and collect like terms, including negative coefficients. |
| Solve linear equations | Keep both sides balanced, move variable terms, and isolate the unknown. |
| Choose the next step | Recognize which transformation preserves equality and advances the solution. |
| Substitution | Replace one variable with an expression and use the result to find the other variable. |
| Elimination | Add equations, sometimes after scaling one or both, to cancel a variable. |
| Number of solutions | Recognize intersecting, parallel, and identical lines. At Stretch level, find a parameter that produces a requested result. |
| Word problems | Model purchases and ticket sales with systems and interpret what the solutions mean. |
| Slope from graphs and tables | Calculate rise over run from plotted points and tables, including negative and fractional slopes. |
| Interpret linear models | Explain the starting value and rate of change with units, then use the model to solve for an input. |
| Solve linear inequalities | Isolate the variable, including cases where dividing by a negative reverses the inequality. |
| Factor quadratics | Recognize which product expands to the same quadratic expression. |
| Solve quadratic equations | Use the zero-product property to find the larger or smaller root, including fractional roots. |
| Find a quadratic’s vertex | Distinguish the input at the vertex from the minimum or maximum value of the function. |

- Choose a skill or **Mixed practice**. Start with **Foundations**, then try **Standard** and **Stretch**.
- Open **Learn** for a worked example of each method. In **Practice**, use **Hint** to get a starting point and **Show solution** to see the full reasoning.
- If an answer needs another try, the trainer gives a check specific to the skill. After a retry, hint, or worked solution, choose **Try a similar question** to practice the same idea with fresh numbers.
- Enter a value in each labeled box. For example, `-3/4` and `-0.75` are equivalent. Use a fraction for repeating decimals. For expressions, type one variable term and one constant at most, such as `-3m + 2`.
- For inequalities, enter the full solution, such as `n >= -3`.
- **Progress** tracks questions worked, questions solved, revealed solutions, and streaks. First-try accuracy counts answers you get right on the first check without opening a hint. A revealed solution counts as a worked question. Skipping a question before checking or revealing it leaves your stats as they were.
- Progress stays in your browser profile. If the browser blocks local storage, you can still practice and track progress until you close or reload the page.

The exercises are generated for this trainer. The topic selection draws on College Board’s [SAT Algebra](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/types/algebra) and [Advanced Math](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/types/advanced) outlines.

## Development

The app uses plain HTML, CSS, and JavaScript. Open `index.html` to run it. With Node.js 20 or newer, run the generator and answer-checking tests from the project folder.

```sh
node --test
```

The tests independently check 9,750 seeded generated problems across thirteen skills and three levels.

To add a skill, implement its generator under `src/generators/` and register it in `src/generators/index.js`. Generators take a random-number function and a level index and return a prompt, supporting material such as equations or a table, an answer, a hint, and worked steps. Add the companion worked example in `src/lessons.js` and load any new generator script in `index.html` before the registry. The topic menu, mixed practice, and progress table use the registry.

The variable, shopping, admissions, and linear model banks are in `src/banks.js`. Noun entries carry both singular and plural forms, so new items can be mixed into existing templates.

## License

[MIT](LICENSE) © 2026 Alexander Nichols, Old Dominion University.
