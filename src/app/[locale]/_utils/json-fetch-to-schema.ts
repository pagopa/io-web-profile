import { Result, err, ok } from 'neverthrow';
import { z } from 'zod';

/**
 * Parses an unknown value against a Zod schema and lifts the outcome into a
 * `neverthrow` Result.
 */
const parseWithSchema = <S extends z.ZodType>(
  schema: S,
  value: unknown
): Result<z.output<S>, string> => {
  const result = schema.safeParse(value);
  return result.success ? ok(result.data) : err(z.prettifyError(result.error));
};

/**
 * Awaits a fetch, parses its JSON body and validates it against the given schema.
 * It never rejects: network errors, timeouts, non-2xx HTTP statuses, invalid JSON
 * and invalid payloads are all returned as `Err` with a readable message.
 */
export const jsonFetchToSchema = async <S extends z.ZodType>(
  request: Promise<Response>,
  schema: S
): Promise<Result<z.output<S>, string>> => {
  try {
    // rejects on network errors and timeouts
    const response = await request;
    if (!response.ok) {
      return err(`Unexpected HTTP status ${response.status}`);
    }
    const json: unknown = await response.json();
    return parseWithSchema(schema, json);
  } catch (error) {
    return err(error instanceof Error ? error.message : String(error));
  }
};
