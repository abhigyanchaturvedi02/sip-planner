# SIP Planner

**What a monthly SIP grows into, what a goal really costs once inflation is counted, and what you give up by spreading a lump sum out.**

[**Open the planner**](https://sip-planner-pi.vercel.app)

![A step-up SIP charted over 15 years](docs/screenshot.png)

It needs no sign-up, and answers three questions:

1. **Step-up SIP:** what does ₹X a month, raised every year, grow into? Shown in
   rupees and in today's money after inflation, with a year-by-year chart and table.
2. **Goal planner:** how much do I need to invest each month to reach a goal,
   once inflation is counted? Shows the flat SIP and the smaller starting SIP with a step-up.
3. **Lump sum vs SIP:** what is the cost of spreading a lump sum over several months?

Your numbers are remembered on your device. **Copy a link to this plan** puts them in a link, so someone else can open the same plan.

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
npm test             # runs the maths tests, needs Node 20 or later
```

## Deploy
Import the repo in Vercel (framework preset: **Other**), or turn on GitHub Pages
from the `main` branch.

## How it's built

HTML, CSS and plain JavaScript modules. Charts are SVG, with no chart library.

| File | Job |
| --- | --- |
| `calc.js` | All the maths, with no page code in it |
| `app.js` | Reads the boxes, checks they're in range, draws the results |
| `tabs.js` | Tabs that work with a mouse, touch or arrow keys |
| `theme.js` | Light and dark themes |

_Returns are assumptions, not predictions. This is not investment advice._

## Licence

MIT
