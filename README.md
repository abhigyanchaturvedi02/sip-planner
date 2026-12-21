# SIP Planner

A fast, no-sign-up calculator for Indian investors. It answers three questions:

1. **Step-up SIP:** what does ₹X a month, raised every year, grow into? Shown in
   rupees and in today's money after inflation, with a year-by-year chart and table.
2. **Goal planner:** how much do I need to invest each month to reach a goal,
   once inflation is counted? Shows the flat SIP and the smaller starting SIP with a step-up.
3. **Lump sum vs SIP:** what is the cost of spreading a lump sum over several months?

## How the maths works
- Annual return is turned into an effective monthly rate: `(1 + R)^(1/12) − 1`.
- SIPs are invested at the start of each month and compound monthly.
- The step-up raises the monthly SIP once a year.
- Future value of a goal = today's cost × (1 + inflation)^years.
- Because the final value grows in a straight line with the starting SIP, the required
  SIP is the goal divided by what ₹1 a month would grow into.

All of it lives in [`calc.js`](calc.js) with tests in [`calc.test.mjs`](calc.test.mjs).

## Run it
No build step and no dependencies.
```bash
npx serve .          # or: python3 -m http.server
npm test             # runs the maths tests with Node 18+
```

## Deploy
Import the repo in Vercel (framework preset: **Other**), or turn on GitHub Pages
from the `main` branch.

## Built with
HTML, CSS and plain JavaScript modules. Charts are hand-drawn SVG.

_Returns are assumptions, not predictions. This is not investment advice._
