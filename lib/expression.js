// Fixed grammar for y=f(x). Only numeric arithmetic can be evaluated.
// Limit both the source and token count before parsing nested expressions.
const functions = new Map(
  Object.entries({
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    exp: Math.exp,
    sqrt: Math.sqrt,
    abs: Math.abs,
    log: Math.log,
    ln: Math.log,
    log10: Math.log10,
  }),
);

export function parseFunction(source) {
  if (typeof source !== 'string' || !source.trim() || source.length > 160)
    throw new Error('函数表达式须为 1–160 个字符');
  const tokens =
    source
      .replace(/^\s*y\s*=\s*/i, '')
      .toLowerCase()
      .replaceAll('π', 'pi')
      .replaceAll('−', '-')
      .replaceAll('×', '*')
      .replaceAll('÷', '/')
      .match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+\d*|\S/g) ?? [];
  if (tokens.length > 96) throw new Error('函数过长，请拆分');
  let i = 0;
  function take(token) {
    if (tokens[i] !== token) return false;
    i++;
    return true;
  }
  function fail() {
    throw new Error('函数语法错误，使用 x、显式乘号 *、^ 和括号，如 2*x^2+sin(x)');
  }
  function group() {
    if (!take('(')) fail();
    const term = sum();
    if (!take(')')) fail();
    return term;
  }
  function primary() {
    if (tokens[i] === '(') return group();
    const key = tokens[i++];
    if (key === 'x') return (x) => x;
    if (key === 'pi') return () => Math.PI;
    if (key === 'e') return () => Math.E;
    if (functions.has(key)) {
      const fn = functions.get(key);
      const arg = group();
      return (x) => fn(arg(x));
    }
    const n = Number(key);
    if (!Number.isFinite(n)) fail();
    return () => n;
  }
  function unary() {
    if (take('-')) {
      const fn = unary();
      return (x) => -fn(x);
    }
    if (take('+')) return unary();
    const base = primary();
    if (!take('^')) return base;
    const exponent = unary();
    return (x) => base(x) ** exponent(x);
  }
  function product() {
    let term = unary();
    while (['*', '/'].includes(tokens[i])) {
      const op = tokens[i++],
        left = term,
        right = unary();
      term = op === '*' ? (x) => left(x) * right(x) : (x) => left(x) / right(x);
    }
    return term;
  }
  function sum() {
    let term = product();
    while (['+', '-'].includes(tokens[i])) {
      const op = tokens[i++],
        left = term,
        right = product();
      term = op === '+' ? (x) => left(x) + right(x) : (x) => left(x) - right(x);
    }
    return term;
  }
  const fn = sum();
  if (i !== tokens.length) fail();
  return fn;
}
