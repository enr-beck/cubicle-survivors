/* Counts requests per address, only in memory. */

/* IPv6 connections get a whole /64 network, so that counts as one address */
export function addressGroup(address) {
  if (!address.includes(':')) return address;
  if (address.startsWith('::ffff:') && address.includes('.')) return address.slice(7);
  const [head, tail = ''] = address.split('::'),
    left = head ? head.split(':') : [],
    right = tail ? tail.split(':') : [],
    gap = address.includes('::')
      ? Array(Math.max(0, 8 - left.length - right.length)).fill('0')
      : [];
  return [...left, ...gap, ...right]
    .slice(0, 4)
    .map((part) => parseInt(part, 16).toString(16))
    .join(':');
}

export function limiter({ max, per }) {
  const windows = new Map();
  let cleaned = 0;
  return (address, now) => {
    if (now - cleaned > per) {
      for (const [k, w] of windows) if (now - w.from >= per) windows.delete(k);
      cleaned = now;
    }
    const w = windows.get(address);
    if (!w || now - w.from >= per) {
      windows.set(address, { from: now, n: 1 });
      return true;
    }
    return ++w.n <= max;
  };
}
