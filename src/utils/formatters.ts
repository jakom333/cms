export function formatPrice(n: number): string {
  if (n >= 1) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const sigFig = n.toPrecision(6);
  return '$' + parseFloat(sigFig).toLocaleString('en-US', { maximumSignificantDigits: 6 });
}

function compactNumber(n: number): string {
  if (n >= 1_000_000_000) {
    return '$' + (n / 1_000_000_000).toFixed(2) + 'B';
  }
  if (n >= 1_000_000) {
    return '$' + (n / 1_000_000).toFixed(2) + 'M';
  }
  if (n >= 1_000) {
    return '$' + (n / 1_000).toFixed(1) + 'K';
  }
  return '$' + n.toLocaleString('en-US');
}

export function formatMarketCap(n: number): string {
  return compactNumber(n);
}

export function formatVolume(n: number): string {
  return compactNumber(n);
}

export function formatPercent(n: number | null): string {
  if (n === null) return '\u2014';
  const sign = n >= 0 ? '+' : '';
  return sign + n.toFixed(2) + '%';
}

export function getChangeColor(n: number | null): string {
  if (n === null) return 'text-gray-400';
  if (n > 0) return 'text-cyan-400';
  if (n < 0) return 'text-red-400';
  return 'text-gray-400';
}

export function getDirectionSymbol(n: number | null): string {
  if (n === null) return '';
  if (n > 0) return '\u25B2';
  if (n < 0) return '\u25BC';
  return '';
}
