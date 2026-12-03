// The physical and analogical representations used while the result is hidden.
export const riddleInputs = {
  v1: [
    { physical: { kind: 'eggs', rows: 2, n: 6 }, analog: { kind: 'tenframe', count: 6 } },
    { physical: { kind: 'stickers', n: 17 }, analog: { kind: 'partwhole', total: '?', parts: ['5 + 5 + 5', 2] } },
    { physical: { kind: 'necklace', count: 20, groupSize: 5, slid: 17 }, analog: { kind: 'partwhole', total: 20, parts: [3, '?'] } },
    { physical: { kind: 'cubes', n: 13, split: 9, color: '#F97316', color2: '#0284C7' }, analog: { kind: 'partwhole', total: '?', parts: [9, 4] } },
    { physical: { kind: 'cubes', n: 13 }, analog: { kind: 'partwhole', total: 20, parts: [13, '?'] } },
  ],
  v2: [
    { physical: { kind: 'necklace', count: 50, groupSize: 10 }, analog: { kind: 'partwhole', total: 50, parts: ['10 + 2', '?'] } },
    { physical: { kind: 'cubes', n: 24 }, analog: { kind: 'partwhole', total: 50, parts: [24, '?'] } },
    { physical: { kind: 'eggq', n: 38 }, analog: { kind: 'partwhole', total: '?', parts: [30, 8] } },
    { physical: { kind: 'stickers', n: 29 }, analog: { kind: 'partwhole', total: '?', parts: [20, '5 + 4'] } },
    { physical: { kind: 'stickers', n: 36 }, analog: { kind: 'partwhole', total: 36, parts: [19, '?'] } },
  ],
  v3: [
    { physical: { kind: 'stickers', n: 89 }, analog: { kind: 'grid', filled: 89 } },
    { physical: { kind: 'cubes', n: 85, split: 47, color: '#F97316', color2: '#0284C7' }, analog: { kind: 'partwhole', total: '?', parts: [47, 38] } },
    { physical: { kind: 'stickers', n: 53 }, analog: { kind: 'partwhole', total: '?', parts: [50, '5 − 2'] } },
    { physical: { kind: 'stickers', n: 75 }, analog: { kind: 'partwhole', total: 100, parts: [75, '?'] } },
    { physical: { kind: 'cubes', n: 100, color: '#8B5CF6' }, analog: { kind: 'grid', filled: 100 } },
  ],
};
