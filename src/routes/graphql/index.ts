import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import {
  graphql,
  GraphQLSchema,
  parse,
  specifiedRules,
  validate,
} from 'graphql';
import { QueryType } from './query.js';
import { MutationType } from './mutations.js';
import depthLimit from 'graphql-depth-limit';

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  fastify.route({
    url: '/',
    method: 'POST',
    schema: {
      ...createGqlResponseSchema,
      response: {
        200: gqlResponseSchema,
      },
    },
    async handler(req, reply) {
      try {
        const validateErrors = await validateDepth(schema, req.body.query);
        if (validateErrors.length > 0) {
          throw validateErrors;
        }
        const result = await graphql({
          schema,
          source: req.body.query,
          variableValues: req.body.variables,
          contextValue: { prisma },
        });
        // console.log(result ? '' : result);
        return result;
      } catch (error) {
        return reply.code(400).send({
          errors: error,
        });
      }
    },
  });
};

export default plugin;

const schema = new GraphQLSchema({
  query: QueryType,
  mutation: MutationType,
});

async function validateDepth(schema: GraphQLSchema, query: string) {
  const document = parse(query);
  const errors = validate(schema, document, [...specifiedRules, depthLimit(5)]);
  return errors;
}
