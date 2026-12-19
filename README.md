# QuantSprint

A free mental arithmetic trainer for quant interview prep. The drill gives you a score; the review shows which operations and number sizes slowed you down and suggests what to practise next.

[Launch QuantSprint](https://smural1.github.io/quantsprint/)

<img src="3-mobile-drill.png" width="310" alt="QuantSprint on a phone, showing the timer, arithmetic question and number keypad">

## How to train

1. Pick operations, ranges and a duration, or use the two-minute Zetamac defaults.
2. Type your answers or use the mobile keypad. Correct answers advance automatically. Press Enter or tap Check to mark an incorrect entry and try again.
3. Review first-try accuracy, median answer times and the slowest questions, then start a focused drill or copy your score card to share.

Default addition uses two numbers from 2 to 100. Subtraction reverses addition. Default multiplication uses 2 to 12 by 2 to 100; division reverses multiplication. A custom multiplication range sets the first factor, and a custom division range sets the divisor. Scores need not match other training sites, even with the same ranges.

## Daily challenge

Each UTC day has the same set of 60 questions for everyone. The first finished two-minute attempt counts; you can replay it without replacing that result. A streak counts completed days and can cover one missed day per Monday–Sunday UTC week. There are no notifications or accounts.

## How the review works

The app records solve time and explicit mistakes per question. A retry can earn a point but does not count as correct on the first try. Breakdowns group questions by operation and by the number of digits in each operand. The recommendation weighs first-try mistakes and slow answers from recent completed runs and shows how many examples it used. It can start a 60-second drill with fresh questions that match both operand sizes, or fall back to one operation if the evidence is thinner. Focused drills and daily replays stay out of the recommendation sample. Personal-best badges compare finished runs with matching durations, operations and ranges.

History stays in the current browser. Clearing browser data will remove it. Sharing is optional and includes only the score summary. There is no app account or analytics service.

## Run locally

Open `index.html` or serve the directory with `python3 -m http.server 8000` and visit `http://localhost:8000`. The release is a single HTML file with no build step, dependencies or external fonts.

## Roadmap

See the repository's Issues tab for proposed practice modules. QuantSprint is an independent practice project and is not affiliated with Zetamac or any trading firm.

## Test the rules

```sh
node --test drill-rules.test.cjs
```

The tests check whether the daily set is repeatable and duplicate-free, whether streak protection resets on Monday UTC, and whether focused practice respects the requested number of digits. They also check that retrying a question does not count as first-try correct.
