import { StandardSchemaV1Error } from '../vendor/standard-schema-v1/error';
import { type StandardSchemaV1 } from '../vendor/standard-schema-v1/spec';

// zod / typeschema
export type ParserZodEsque<TInput, TParsedInput> = {
  _input: TInput;
  _output: TParsedInput;
};

export type ParserValibotEsque<TInput, TParsedInput> = {
  schema: {
    _types?: {
      input: TInput;
      output: TParsedInput;
    };
  };
};

export type ParserArkTypeEsque<TInput, TParsedInput> = {
  inferIn: TInput;
  infer: TParsedInput;
};

export type ParserStandardSchemaEsque<TInput, TParsedInput> = StandardSchemaV1<
  TInput,
  TParsedInput
>;

export type ParserMyZodEsque<TInput> = {
  parse: (input: any) => TInput;
};

export type ParserSuperstructEsque<TInput> = {
  create: (input: unknown) => TInput;
};

export type ParserCustomValidatorEsque<TOutput, TInput = unknown> = (
  input: TInput,
) => Promise<TOutput> | TOutput;

export type ParserYupEsque<TInput> = {
  validateSync: (input: unknown) => TInput;
};

export type ParserScaleEsque<TInput> = {
  assert(value: unknown): asserts value is TInput;
};

/**
 * Parser with encode capability (e.g., Zod v4.1+ codecs)
 * encode() transforms _output (runtime type) → _input (wire type)
 */
export type ParserWithEncode<TInput, TOutput> = {
  _input: TInput;
  _output: TOutput;
  encode: (value: TOutput) => TInput | Promise<TInput>;
};

export type ParserWithoutInput<TOutput> =
  | ParserCustomValidatorEsque<TOutput>
  | ParserMyZodEsque<TOutput>
  | ParserScaleEsque<TOutput>
  | ParserSuperstructEsque<TOutput>
  | ParserYupEsque<TOutput>;

/**
 * Parser with explicit input type (for transforms/codecs)
 * Used when the input type differs from the output type
 */
export type ParserWithTransform<TInput, TOutput> =
  ParserCustomValidatorEsque<TOutput, TInput>;

export type ParserWithInputOutput<TInput, TParsedInput> =
  | ParserZodEsque<TInput, TParsedInput>
  | ParserValibotEsque<TInput, TParsedInput>
  | ParserArkTypeEsque<TInput, TParsedInput>
  | ParserStandardSchemaEsque<TInput, TParsedInput>;

export type Parser =
  | ParserWithInputOutput<any, any>
  | ParserWithoutInput<any>
  | ParserWithTransform<any, any>;

/**
 * Encoder type - a schema that can encode values (like Zod codecs)
 */
export type Encoder = ParserWithEncode<any, any>;

export type inferParser<TParser extends Parser> =
  TParser extends ParserStandardSchemaEsque<infer $TIn, infer $TOut>
    ? {
        in: $TIn;
        out: $TOut;
      }
    : TParser extends ParserWithInputOutput<infer $TIn, infer $TOut>
      ? {
          in: $TIn;
          out: $TOut;
        }
      : // Check for custom validator functions with explicit input types
        TParser extends (input: infer $TIn) => infer $TOut | Promise<infer $TOut>
        ? // If input is 'unknown', use output type for both (backward compat for validators)
          // If input is specific, use both types (for transforms/codecs)
          unknown extends $TIn
          ? {
              in: $TOut;
              out: $TOut;
            }
          : {
              in: $TIn;
              out: $TOut;
            }
        : TParser extends ParserWithoutInput<infer $InOut>
          ? {
              in: $InOut;
              out: $InOut;
            }
          : never;

/**
 * A parse/transform function type
 * @template TOutput - The output type of the parse function
 * @template TInput - The input type of the parse function (defaults to unknown for validators)
 */
export type ParseFn<TOutput, TInput = unknown> = (
  value: TInput,
) => Promise<TOutput> | TOutput;

export function getParseFn<TType>(procedureParser: Parser): ParseFn<TType> {
  const parser = procedureParser as any;
  const isStandardSchema = '~standard' in parser;

  if (typeof parser === 'function' && typeof parser.assert === 'function') {
    // ParserArkTypeEsque - arktype schemas shouldn't be called as a function because they return a union type instead of throwing
    return parser.assert.bind(parser);
  }

  if (typeof parser === 'function' && !isStandardSchema) {
    // ParserValibotEsque (>= v0.31.0)
    // ParserCustomValidatorEsque - note the check for standard-schema conformance - some libraries like `effect` use function schemas which are *not* a "parse" function.
    return parser;
  }

  if (typeof parser.parseAsync === 'function') {
    // ParserZodEsque
    return parser.parseAsync.bind(parser);
  }

  if (typeof parser.parse === 'function') {
    // ParserZodEsque
    // ParserValibotEsque (< v0.13.0)
    return parser.parse.bind(parser);
  }

  if (typeof parser.validateSync === 'function') {
    // ParserYupEsque
    return parser.validateSync.bind(parser);
  }

  if (typeof parser.create === 'function') {
    // ParserSuperstructEsque
    return parser.create.bind(parser);
  }

  if (typeof parser.assert === 'function') {
    // ParserScaleEsque
    return (value) => {
      parser.assert(value);
      return value as TType;
    };
  }

  if (isStandardSchema) {
    // StandardSchemaEsque
    return async (value) => {
      const result = await parser['~standard'].validate(value);
      if (result.issues) {
        throw new StandardSchemaV1Error(result.issues);
      }
      return result.value;
    };
  }

  throw new Error('Could not find a validator fn');
}

/**
 * Infer encoder types - for output encoding, types are swapped:
 * - 'in' is what the resolver returns (_output / decoded type)
 * - 'out' is what the client receives (_input / encoded type)
 */
export type inferEncoder<TEncoder extends Encoder> =
  TEncoder extends ParserWithEncode<infer $TIn, infer $TOut>
    ? {
        // Swapped for encode direction: resolver returns decoded, client gets encoded
        in: $TOut; // What resolver returns (decoded/runtime type)
        out: $TIn; // What client receives (encoded/wire type)
      }
    : never;

/**
 * Get the encode function from a schema with encode capability
 * Used for output encoding with Zod codecs
 */
export function getEncodeFn<TEncoded, TDecoded>(
  encoder: ParserWithEncode<TEncoded, TDecoded>,
): ParseFn<TEncoded, TDecoded> {
  if (typeof encoder.encode === 'function') {
    return encoder.encode.bind(encoder);
  }

  // Check for encodeAsync (if Zod adds it in the future)
  if (typeof (encoder as any).encodeAsync === 'function') {
    return (encoder as any).encodeAsync.bind(encoder);
  }

  throw new Error('Could not find an encode fn');
}

/**
 * Check if a schema has encode capability (is a codec)
 */
export function hasEncodeFn(schema: unknown): schema is Encoder {
  return (
    typeof schema === 'object' &&
    schema !== null &&
    'encode' in schema &&
    typeof (schema as any).encode === 'function'
  );
}
