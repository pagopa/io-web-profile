import { z } from 'zod';
import { err, ok } from 'neverthrow';
import { jsonFetchToSchema } from '../json-fetch-to-schema';

const PersonSchema = z.object({ name: z.string(), age: z.number() });

const jsonResponse = (body: unknown, status = 200) =>
  Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );

describe('jsonFetchToSchema', () => {
  test('returns Ok with the parsed value when the payload is valid', async () => {
    const result = await jsonFetchToSchema(jsonResponse({ name: 'Mario', age: 40 }), PersonSchema);
    expect(result).toEqual(ok({ name: 'Mario', age: 40 }));
  });

  test('returns Err when the HTTP status is not ok', async () => {
    const result = await jsonFetchToSchema(jsonResponse({}, 500), PersonSchema);
    expect(result).toEqual(err('Unexpected HTTP status 500'));
  });

  test('returns Err describing the invalid fields when the payload does not match the schema', async () => {
    const result = await jsonFetchToSchema(jsonResponse({ name: 'Mario' }), PersonSchema);
    expect(result.isErr()).toBe(true);
    expect(result.isErr() && result.error).toContain('age');
  });

  test('returns Err when the body is not valid JSON', async () => {
    const result = await jsonFetchToSchema(
      Promise.resolve(new Response('<html>not json</html>', { status: 200 })),
      PersonSchema
    );
    expect(result.isErr()).toBe(true);
  });

  test('returns Err when the request rejects (network error or timeout)', async () => {
    const result = await jsonFetchToSchema(Promise.reject(new Error('timeout')), PersonSchema);
    expect(result).toEqual(err('timeout'));
  });

  test('returns Err when the request rejects with a non Error value', async () => {
    const result = await jsonFetchToSchema(Promise.reject('max-retries'), PersonSchema);
    expect(result).toEqual(err('max-retries'));
  });
});
