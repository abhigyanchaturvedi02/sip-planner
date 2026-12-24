// Pure maths for the planner. No DOM here, so it can be tested with Node.

/** Effective monthly rate from an annual rate in percent (12 -> ~0.949%). */
export function monthlyRate(annualPct) {
  return Math.pow(1 + annualPct / 100, 1 / 12) - 1;
}

/**
 * Step-up SIP: invest `monthly` at the start of every month, raise it by
 * `stepUpPct` once a year. Returns one row per year.
 */
export function stepUpSip({ monthly, stepUpPct = 0, returnPct, years, inflationPct = 0 }) {
  const r = monthlyRate(returnPct);
  let value = 0;
  let invested = 0;
  let sip = monthly;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      value = (value + sip) * (1 + r);
      invested += sip;
    }
    rows.push({
      year: y,
      sip,
      invested,
      value,
      real: value / Math.pow(1 + inflationPct / 100, y),
    });
    sip = sip * (1 + stepUpPct / 100);
  }
  return rows;
}

/** One-time investment grown for `years`. */
export function lumpSum({ amount, returnPct, years }) {
  return amount * Math.pow(1 + returnPct / 100, years);
}

/**
 * The same amount split into equal instalments over `months`, then left alone
 * until `years` is up. Instalments can't run past the end, so a longer spread
 * is shortened to fit, and `months` in the result says what was used.
 */
export function spreadOut({ amount, months, returnPct, years }) {
  const total = years * 12;
  const used = Math.min(months, total);
  const r = monthlyRate(returnPct);
  let value = 0;
  for (let m = 0; m < used; m++) value = (value + amount / used) * (1 + r);
  return { months: used, value: value * Math.pow(1 + r, total - used) };
}

/**
 * Starting monthly SIP needed to reach `target` (in today's money) after
 * `years`, given inflation and a yearly step-up. Value is linear in the
 * starting SIP, so one run at Rs 1 is enough.
 */
export function requiredSip({ target, years, returnPct, inflationPct = 0, stepUpPct = 0 }) {
  const future = target * Math.pow(1 + inflationPct / 100, years);
  const perRupee = stepUpSip({ monthly: 1, stepUpPct, returnPct, years }).at(-1).value;
  return { future, monthly: future / perRupee };
}
