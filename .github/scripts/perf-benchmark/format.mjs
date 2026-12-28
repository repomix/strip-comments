const time = ({ median, iqr }) => `${median.toFixed(2)} ± ${iqr.toFixed(2)}`;

function comparison({ pr, main }) {
  if (!main) return `${time(pr)} (new)`;
  const delta = (pr.median / main.median - 1) * 100;
  return `${time(main)} → ${time(pr)} (${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%)`;
}

export function table(results) {
  const labels = Object.keys(results);
  const names = new Set(Object.values(results).flatMap((result) => result.rows.map(({ name }) => name)));
  const lines = [
    `| Case | ${labels.join(' | ')} |`,
    `| --- | ${labels.map(() => '---').join(' | ')} |`,
  ];
  for (const name of names) {
    const cells = Object.values(results).map(({ rows }) => {
      const row = rows.find((entry) => entry.name === name);
      return row ? comparison(row) : '-';
    });
    lines.push(`| ${name} | ${cells.join(' | ')} |`);
  }
  const counts = Object.entries(results).map(([os, data]) => `${os} × ${data.runs}`);
  return [
    'main → PR in ms (median ± IQR). Negative changes are faster.',
    '',
    ...lines,
    '',
    `First strip per fresh Node process, alternating sides. ${counts.join(', ')} per language.\n`,
    'Each process also contributes one require sample. Small changes (around 5%) can be runner noise.',
  ].join('\n');
}
