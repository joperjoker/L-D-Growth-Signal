export function verifiedShape(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).sort().join(',') !== 'apiKey,appId,authDomain,projectId' ||
      input.projectId !== 'growth-signal-test' ||
      ![input.apiKey,input.appId,input.authDomain].every(s =>
        typeof s === 'string' && s.length > 0 && !/[\s<>]/.test(s)) ||
      !/^[a-z0-9.-]+\.[a-z]+$/i.test(input.authDomain) ||
      !/^1:[0-9]+:web:[a-z0-9]+$/i.test(input.appId) ||
      !/^[a-zA-Z0-9_-]{20,}$/.test(input.apiKey)) return null;
  // Syntax checks cannot attest ownership. Operator verification is still required.
  return Object.freeze({ ...input });
}
