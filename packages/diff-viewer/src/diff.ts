export interface DiffLine {
  type: 'equal' | 'add' | 'remove';
  text: string;
  /** 1-based line in the old text; absent for added lines. */
  oldLine?: number;
  /** 1-based line in the new text; absent for removed lines. */
  newLine?: number;
  /** This changed line ends the file without a newline. */
  noNewline?: true;
}

type Operation = Pick<DiffLine, 'type' | 'text'>;

/** Line diff: removals come before additions within a change. */
export function diffLines(oldText: string, newText: string): DiffLine[] {
  const a = split(oldText);
  const b = split(newText);
  const ops = myers(a, b) ?? linearSpaceDiff(a, b);
  let oldLine = 0;
  let newLine = 0;
  return ops.map(({ type, text }) => ({
    type,
    text: text.endsWith('\n') ? text.slice(0, -1) : text,
    ...(type !== 'add' && { oldLine: ++oldLine }),
    ...(type !== 'remove' && { newLine: ++newLine }),
    ...(type !== 'equal' && !text.endsWith('\n') && { noNewline: true as const }),
  }));
}

// Keep Myers' fast path for similar texts, with a fixed memory budget for its edit trace.
const MAX_MYERS_DISTANCE = 128;

function myers(a: string[], b: string[]): Operation[] | undefined {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) > MAX_MYERS_DISTANCE) return undefined;
  const offset = MAX_MYERS_DISTANCE + 1;
  const v = new Int32Array(2 * offset + 1);
  const trace: Int32Array[] = [];

  search: for (let d = 0; d <= n + m; d++) {
    if (d > MAX_MYERS_DISTANCE) return undefined;
    trace.push(v.slice(offset - d, offset + d + 1));
    for (let k = -d; k <= d; k += 2) {
      const down = k === -d || (k !== d && (v[offset + k - 1] ?? 0) < (v[offset + k + 1] ?? 0));
      let x = down ? (v[offset + k + 1] ?? 0) : (v[offset + k - 1] ?? 0) + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) break search;
    }
  }

  const ops: Operation[] = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0; d--) {
    const prev = trace[d];
    const k = x - y;
    const down = k === -d || (k !== d && (prev?.[d + k - 1] ?? 0) < (prev?.[d + k + 1] ?? 0));
    const prevK = down ? k + 1 : k - 1;
    const prevX = prev?.[d + prevK] ?? 0;
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      ops.push({ type: 'equal', text: a[--x] ?? '' });
      y--;
    }
    if (d > 0) {
      if (x === prevX) ops.push({ type: 'add', text: b[--y] ?? '' });
      else ops.push({ type: 'remove', text: a[--x] ?? '' });
    }
  }
  return ops.reverse();
}

// Exact alignment costs time proportional to rows × columns; past this (~0.1 s of work) a region is
// first cut at lines unique to both sides so a huge file can't freeze the page.
const MAX_SCORE_CELLS = 4_000_000;

// Hirschberg's algorithm recovers the common subsequence using a single score row per pass.
function linearSpaceDiff(a: string[], b: string[]): Operation[] {
  const ops: Operation[] = [];
  let x = 0;
  let y = 0;
  const changes = (endX: number, endY: number) => {
    while (x < endX) ops.push({ type: 'remove', text: a[x++] ?? '' });
    while (y < endY) ops.push({ type: 'add', text: b[y++] ?? '' });
  };
  const equal = (i: number, j: number) => {
    changes(i, j);
    ops.push({ type: 'equal', text: a[x++] ?? '' });
    y++;
  };
  const shared = new Set(b);
  if (a.some((line) => shared.has(line))) match(0, a.length, 0, b.length);
  changes(a.length, b.length);
  return ops;

  function match(startX: number, endX: number, startY: number, endY: number) {
    while (startX < endX && startY < endY && a[startX] === b[startY]) equal(startX++, startY++);
    let tail = 0;
    while (startX < endX && startY < endY && a[endX - 1] === b[endY - 1]) {
      endX--;
      endY--;
      tail++;
    }
    if (startX < endX && startY < endY) {
      const big = (endX - startX) * (endY - startY) > MAX_SCORE_CELLS;
      // Without unique lines to cut at, a big region still takes the exact (slow) alignment.
      const chain = big ? anchors(startX, endX, startY, endY) : [];
      if (chain.length > 0) {
        let x = startX;
        let y = startY;
        for (const [i, j] of chain) {
          match(x, i, y, j);
          equal(i, j);
          x = i + 1;
          y = j + 1;
        }
        match(x, endX, y, endY);
      } else if (endX - startX === 1) {
        for (let j = startY; j < endY; j++) {
          if (a[startX] !== b[j]) continue;
          equal(startX, j);
          break;
        }
      } else {
        const midX = Math.floor((startX + endX) / 2);
        const midY = splitAt(midX, startX, endX, startY, endY);
        match(startX, midX, startY, midY);
        match(midX, endX, midY, endY);
      }
    }
    for (let i = 0; i < tail; i++) equal(endX + i, endY + i);
  }

  // Lines that occur once on each side, longest run in the same order (patience diff).
  function anchors(startX: number, endX: number, startY: number, endY: number) {
    const counts = new Map<string, { a: number; b: number; j: number }>();
    for (let j = startY; j < endY; j++) {
      const line = b[j] ?? '';
      const count = counts.get(line);
      if (count) count.b++;
      else counts.set(line, { a: 0, b: 1, j });
    }
    for (let i = startX; i < endX; i++) {
      const count = counts.get(a[i] ?? '');
      if (count) count.a++;
    }
    const pairs: [number, number][] = [];
    for (let i = startX; i < endX; i++) {
      const count = counts.get(a[i] ?? '');
      if (count?.a === 1 && count.b === 1) pairs.push([i, count.j]);
    }
    const tails: number[] = [];
    const previous = new Int32Array(pairs.length).fill(-1);
    pairs.forEach(([, j], p) => {
      let low = 0;
      let high = tails.length;
      while (low < high) {
        const mid = (low + high) >> 1;
        if ((pairs[tails[mid] ?? 0]?.[1] ?? 0) < j) low = mid + 1;
        else high = mid;
      }
      if (low > 0) previous[p] = tails[low - 1] ?? -1;
      tails[low] = p;
    });
    const chain: [number, number][] = [];
    for (let p = tails.at(-1) ?? -1; p >= 0; p = previous[p] ?? -1) {
      const pair = pairs[p];
      if (pair) chain.push(pair);
    }
    return chain.reverse();
  }

  function splitAt(midX: number, startX: number, endX: number, startY: number, endY: number) {
    const forward = scores(startX, midX, startY, endY, 1);
    const backward = scores(endX - 1, midX - 1, endY - 1, startY - 1, -1);
    const length = endY - startY;
    let best = -1;
    let split = startY;
    for (let j = 0; j <= length; j++) {
      const score = (forward[j] ?? 0) + (backward[length - j] ?? 0);
      if (score <= best) continue;
      best = score;
      split = startY + j;
    }
    return split;
  }

  function scores(fromX: number, toX: number, fromY: number, toY: number, dir: 1 | -1) {
    const length = Math.abs(toY - fromY);
    const row = new Int32Array(length + 1);
    for (let i = fromX; i !== toX; i += dir) {
      let diagonal = 0;
      for (let j = 1; j <= length; j++) {
        const previous = row[j] ?? 0;
        row[j] =
          a[i] === b[fromY + (j - 1) * dir] ? diagonal + 1 : Math.max(previous, row[j - 1] ?? 0);
        diagonal = previous;
      }
    }
    return row;
  }
}

function split(text: string) {
  const lines = text.split(/\r?\n/);
  const last = lines.pop();
  const terminated = lines.map((line) => `${line}\n`);
  if (last) terminated.push(last);
  return terminated;
}
