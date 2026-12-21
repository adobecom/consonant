// A small JSON Schema subset and its validator (type, enum, const, required, properties,
// additionalProperties: false, items, minItems, maxItems, pattern). Enough to check the typed
// content the parser writes and, the same way, whatever an LLM returns in the residue pass.

export const S = {
  inline: { type: 'string', description: 'inline HTML: text with a, strong, em, b, i, u, s, sup, sub, br, code only' },
  text: { type: 'string' },
  heading: { type: 'object', required: ['level', 'text'], additionalProperties: false, properties: { level: { type: 'integer', enum: [1, 2, 3, 4, 5, 6] }, text: { type: 'string' } } },
  link: { type: 'object', required: ['href', 'text', 'wrap'], additionalProperties: false, properties: { href: { type: 'string' }, text: { type: 'string' }, wrap: { type: ['string', 'null'], enum: [null, 'em', 'strong', 'em>strong', 'strong>em', 'bare'] } } },
  image: { type: 'object', required: ['src', 'alt'], additionalProperties: false, properties: { src: { type: 'string' }, alt: { type: 'string' }, width: { type: 'integer' }, height: { type: 'integer' } } },
};
S.icon = { type: 'object', required: ['kind'], additionalProperties: false, properties: { kind: { type: 'string', enum: ['svg-link', 'picture'] }, href: { type: 'string' }, text: { type: 'string' }, image: S.image } };
S.nullable = (s) => ({ ...s, type: [].concat(s.type, 'null'), ...(s.enum ? { enum: [...s.enum, null] } : {}) });
S.array = (items, extra = {}) => ({ type: 'array', items, ...extra });
S.object = (properties, required = Object.keys(properties)) => ({ type: 'object', required, additionalProperties: false, properties });

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);

/** Validate a value against a schema. Returns a list of errors ("path: message"), empty when valid. */
export function validate(schema, value, path = '$') {
  const errors = [];
  const types = [].concat(schema.type ?? []);
  const t = typeOf(value);
  if (types.length && !types.includes(t) && !(t === 'integer' && types.includes('number'))) return [`${path}: expected ${types.join('|')}, got ${t}`];
  if (schema.enum && !schema.enum.some((e) => e === value)) errors.push(`${path}: ${JSON.stringify(value)} not in ${JSON.stringify(schema.enum)}`);
  if ('const' in schema && schema.const !== value) errors.push(`${path}: expected ${JSON.stringify(schema.const)}`);
  if (t === 'string' && schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path}: does not match ${schema.pattern}`);
  if (t === 'object') {
    for (const k of schema.required ?? []) if (!(k in value)) errors.push(`${path}.${k}: required`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (sub) errors.push(...validate(sub, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${path}.${k}: not allowed`);
    }
  }
  if (t === 'array') {
    if (schema.minItems != null && value.length < schema.minItems) errors.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems != null && value.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.items) value.forEach((v, i) => errors.push(...validate(schema.items, v, `${path}[${i}]`)));
  }
  return errors;
}
