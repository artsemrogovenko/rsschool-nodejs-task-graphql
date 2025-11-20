import type { User } from '@prisma/client';
import {
    GraphQLObjectType,
    GraphQLNonNull,
    GraphQLString,
    GraphQLFloat,
    GraphQLBoolean,
    GraphQLInt,
    GraphQLInputObjectType,
} from 'graphql';
import type { GraphQLContext } from './types/myTypes.js';
import { MemberTypeIdType, UserType } from './query.js';
import { randomUUID } from 'node:crypto';

export const CreateUserInput = new GraphQLInputObjectType({
  name: 'CreateUser',
  fields: () => ({
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
  }),
});

export const CreateProfileInput = new GraphQLInputObjectType({
  name: 'CreateProfile',
  fields: () => ({
    isMale: { type: new GraphQLNonNull(GraphQLBoolean) },
    yearOfBirth: { type: new GraphQLNonNull(GraphQLInt) },
    memberType: { type: new GraphQLNonNull(MemberTypeIdType) },
  }),
});

export const CreateMemberInput = new GraphQLInputObjectType({
  name: 'CreateMember',
  fields: () => ({
    discount: { type: new GraphQLNonNull(GraphQLFloat) },
    postsLimitPerMonth: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

export const CreatePostInput = new GraphQLInputObjectType({
  name: 'CreatePost',
  fields: () => ({
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

export const MutationInput = new GraphQLObjectType<unknown, GraphQLContext>({
  name: 'Mutation',
  fields: () => ({
    createUser: {
      type: new GraphQLNonNull(UserType),
      args: {
        input: { type: new GraphQLNonNull(CreateUserInput) },
      },
      resolve: async (_src, { input }: { input: Omit<User, 'id'> }, { prisma }) => {
        const user: User = {
          id: randomUUID(),
          ...input,
        };
        const created = await prisma.user.create({
          data: user,
        });
        return created;
      },
    },
  }),
});
