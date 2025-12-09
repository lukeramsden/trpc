import { testServerAndClientResource } from '@trpc/client/__tests__/testClientResource';
import { initTRPC } from '@trpc/server';
import myzod from 'myzod';
import * as t from 'superstruct';
import * as v0 from 'valibot0';
import * as v1 from 'valibot1';
import * as yup from 'yup';
import { z } from 'zod';

test('zod', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(z.string().or(z.number()))
      .output(
        z.object({
          input: z.string(),
        }),
      )
      // @ts-expect-error mismatch between input and output
      .query((opts) => {
        return { input: opts.input };
      }),
  });
  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('zod async', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(z.string().or(z.number()))
      .output(
        z
          .object({
            input: z.string(),
          })
          .refine(async (value) => !!value),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('zod transform', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(z.string().or(z.number()))
      .output(
        z.object({
          input: z.string().transform((s) => s.length),
        }),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeNumber();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": 6,
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v0', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v0.parser(v0.union([v0.string(), v0.number()])))
      .output(v0.parser(v0.object({ input: v0.string() })))
      .query(({ input }) => {
        return { input: input as string };
      }),
  });
  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v0 async', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v0.parserAsync(v0.unionAsync([v0.string(), v0.number()])))
      .output(
        v0.parserAsync(
          v0.pipeAsync(
            v0.objectAsync({ input: v0.string() }),
            v0.checkAsync(async (value) => !!value),
          ),
        ),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v0 transform', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v0.parser(v0.union([v0.string(), v0.number()])))
      .output(
        v0.parser(
          v0.object({
            input: v0.pipe(
              v0.string(),
              v0.transform((s) => s.length),
            ),
          }),
        ),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeNumber();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": 6,
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v1', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v1.union([v1.string(), v1.number()]))
      .output(v1.object({ input: v1.string() }))
      .query(({ input }) => {
        return { input: input as string };
      }),
  });
  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v1 async', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v1.parserAsync(v1.unionAsync([v1.string(), v1.number()])))
      .output(
        v1.parserAsync(
          v1.pipeAsync(
            v1.objectAsync({ input: v1.string() }),
            v1.checkAsync(async (value) => !!value),
          ),
        ),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('valibot v1 transform', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(v1.union([v1.string(), v1.number()]))
      .output(
        v1.object({
          input: v1.pipe(
            v1.string(),
            v1.transform((s) => s.length),
          ),
        }),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeNumber();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": 6,
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('superstruct', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(t.union([t.string(), t.number()]))
      .output(
        t.object({
          input: t.string(),
        }),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('yup', async () => {
  const yupStringOrNumber = (value: unknown) => {
    switch (typeof value) {
      case 'number':
        return yup.number().required();
      case 'string':
        return yup.string().required();
      case 'bigint': {
        throw new Error('Not implemented yet: "bigint" case');
      }
      case 'boolean': {
        throw new Error('Not implemented yet: "boolean" case');
      }
      case 'symbol': {
        throw new Error('Not implemented yet: "symbol" case');
      }
      case 'undefined': {
        throw new Error('Not implemented yet: "undefined" case');
      }
      case 'object': {
        throw new Error('Not implemented yet: "object" case');
      }
      case 'function': {
        throw new Error('Not implemented yet: "function" case');
      }
      default:
        throw new Error('Fail');
    }
  };

  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(yup.lazy(yupStringOrNumber))
      .output(
        yup.object({
          input: yup.string().strict().required(),
        }),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('myzod', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input(myzod.string().or(myzod.number()))
      .output(
        myzod.object({
          input: myzod.string(),
        }),
      )
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('validator fn', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input((value: unknown) => value as number | string)
      .output((value: unknown) => {
        if (typeof (value as any).input === 'string') {
          return value as { input: string };
        }
        throw new Error('Fail');
      })
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('async validator fn', async () => {
  const trpc = initTRPC.create();
  const router = trpc.router({
    q: trpc.procedure
      .input((value: unknown) => value as number | string)
      .output(async (value: any): Promise<{ input: string }> => {
        if (value && typeof value.input === 'string') {
          return { input: value.input };
        }
        throw new Error('Fail');
      })
      .query(({ input }) => {
        return { input: input as string };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query('foobar');
  expectTypeOf(output.input).toBeString();
  expect(output).toMatchInlineSnapshot(`
    Object {
      "input": "foobar",
    }
  `);

  await expect(ctx.client.q.query(1234)).rejects.toMatchInlineSnapshot(
    `[TRPCClientError: Output validation failed]`,
  );
});

test('typed output function (codec-like)', async () => {
  // This tests the ability to use a typed output function where the input type
  // differs from the output type, similar to how Zod codecs work.
  // The resolver returns a bigint, the encoder converts it to a string.

  const trpc = initTRPC.create();

  // Simulate a codec-like encoder function with explicit input type
  const bigintToString = (value: bigint): string => value.toString();

  const router = trpc.router({
    q: trpc.procedure
      .output(bigintToString)
      .query(() => {
        // The resolver should return what the encoder expects (bigint)
        return 123n;
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  // The client receives the encoded output (string)
  expectTypeOf(output).toBeString();
  expect(output).toBe('123');
});

test('typed output function with object (codec-like)', async () => {
  // Test with objects - similar to Zod codec with nested transformations

  const trpc = initTRPC.create();

  // Encoder that transforms bigint to string in an object
  const encoder = (value: { count: bigint; name: string }): {
    count: string;
    name: string;
  } => ({
    count: value.count.toString(),
    name: value.name,
  });

  const router = trpc.router({
    q: trpc.procedure
      .output(encoder)
      .query(() => {
        // Resolver returns the decoded type (with bigint)
        return { count: 42n, name: 'test' };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  // Client receives the encoded type (with string)
  expectTypeOf(output.count).toBeString();
  expectTypeOf(output.name).toBeString();
  expect(output).toEqual({ count: '42', name: 'test' });
});

test('typed async output function (codec-like)', async () => {
  const trpc = initTRPC.create();

  // Async encoder
  const asyncEncoder = async (value: Date): Promise<string> => {
    return value.toISOString();
  };

  const router = trpc.router({
    q: trpc.procedure
      .output(asyncEncoder)
      .query(() => {
        return new Date('2024-01-15T00:00:00.000Z');
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  expectTypeOf(output).toBeString();
  expect(output).toBe('2024-01-15T00:00:00.000Z');
});

test('backward compat: unknown input still works', async () => {
  // Verify backward compatibility - functions with unknown input
  // should still work and have both in/out as the same type

  const trpc = initTRPC.create();

  // Traditional validator with unknown input
  const validator = (value: unknown): { name: string } => {
    if (typeof value === 'object' && value && 'name' in value) {
      return { name: String((value as any).name) };
    }
    throw new Error('Invalid value');
  };

  const router = trpc.router({
    q: trpc.procedure
      .output(validator)
      .query(() => {
        // With unknown input, both in and out are the same type
        return { name: 'test' };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  expectTypeOf(output.name).toBeString();
  expect(output).toEqual({ name: 'test' });
});

test('outputEncoder with codec-like schema', async () => {
  // Test the new outputEncoder() method with a codec-like schema
  // This simulates what Zod v4.1+ codecs look like

  const trpc = initTRPC.create();

  // Create a mock codec schema that mimics Zod codec structure
  const mockCodecSchema = {
    _input: '' as string, // Wire type (encoded)
    _output: 0n as bigint, // Runtime type (decoded)
    encode: (value: bigint): string => value.toString(),
    // parse would go the other direction: string -> bigint
    parse: (value: unknown) => BigInt(value as string),
  };

  const router = trpc.router({
    q: trpc.procedure
      .outputEncoder(mockCodecSchema)
      .query(() => {
        // Resolver returns bigint (decoded/runtime type)
        return 123n;
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  // Client receives string (encoded/wire type)
  expectTypeOf(output).toBeString();
  expect(output).toBe('123');
});

test('outputEncoder with nested codec-like schema', async () => {
  const trpc = initTRPC.create();

  // Simulate a schema with nested codec - like z.object({ value: stringToBigInt })
  const mockNestedCodecSchema = {
    _input: { value: '' } as { value: string },
    _output: { value: 0n } as { value: bigint },
    encode: (obj: { value: bigint }): { value: string } => ({
      value: obj.value.toString(),
    }),
  };

  const router = trpc.router({
    q: trpc.procedure
      .outputEncoder(mockNestedCodecSchema)
      .query(() => {
        // Resolver returns the decoded type (with bigint)
        return { value: 42n };
      }),
  });

  await using ctx = testServerAndClientResource(router);

  const output = await ctx.client.q.query();
  // Client receives the encoded type (with string)
  expectTypeOf(output.value).toBeString();
  expect(output).toEqual({ value: '42' });
});

// Skip this test until Zod is upgraded to v4.1+ which has codec support
// Codecs were introduced in Zod 4.1.0: https://zod.dev/codecs
test.skip('zod codec (requires Zod v4.1+)', async () => {
  const trpc = initTRPC.create();

  // This is how it would work with actual Zod codecs once available:
  //
  // const stringToBigInt = z.codec(z.string(), z.bigint(), {
  //   decode: (s) => BigInt(s),
  //   encode: (n) => n.toString(),
  // });
  //
  // const router = trpc.router({
  //   q: trpc.procedure
  //     .outputEncoder(z.object({ value: stringToBigInt }))
  //     .query(() => {
  //       // Resolver returns bigint (decoded type)
  //       return { value: 123n };
  //     }),
  // });
  //
  // await using ctx = testServerAndClientResource(router);
  // const output = await ctx.client.q.query();
  // // Client receives string (encoded type)
  // expectTypeOf(output.value).toBeString();
  // expect(output).toEqual({ value: '123' });

  // For now, just pass - this test documents the intended usage
  expect(true).toBe(true);
});
