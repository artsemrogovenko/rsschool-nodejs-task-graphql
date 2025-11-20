import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import {
  graphql,
  GraphQLID,
  GraphQLObjectType,
  GraphQLString,
  GraphQLNonNull,
  GraphQLFloat,
  GraphQLList,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLSchema,
} from 'graphql';
import type { PrismaClient } from '@prisma/client';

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
    async handler(req) {
      const result = await graphql({
        schema,
        source: req.body.query,
        variableValues: req.body.variables,
        contextValue: { prisma },
      });
      // console.log(result);
      return result;
    },
  });
};

export default plugin;

type Member = {
  id: MemberTypeId;
  discount: number;
  postsLimitPerMonth: number;
};

enum MemberTypeId {
  BASIC,
  BUSINESS,
}

type Post = {
  id: string;
  title: string;
  content: string;
};

type User = {
  id: string;
  name: string;
  balance: number;
  profile: Profile;
  posts: Post[];
  userSubscribedTo: User[];
  subscribedToUser: User[];
};

type Profile = {
  id: string;
  isMale: boolean;
  yearOfBirth: number;
  memberType: Member;
};

export interface GraphQLContext {
  prisma: PrismaClient;
}

export const UserType = new GraphQLObjectType<User, GraphQLContext>({
  name: 'User',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
    profile: { type: ProfileType },
    userSubscribedTo: { type: new GraphQLNonNull(new GraphQLList(UserType)) },
    subscribedToUser: { type: new GraphQLNonNull(new GraphQLList(UserType)) },
  }),
});

export const ProfileType = new GraphQLObjectType<Profile, GraphQLContext>({
  name: 'Profile',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    isMale: { type: new GraphQLNonNull(GraphQLBoolean) },
    yearOfBirth: { type: new GraphQLNonNull(GraphQLInt) },
    memberType: { type: new GraphQLNonNull(MemberType) },
  }),
});

export const MemberTypeIdType = new GraphQLEnumType({
  name: 'MemberTypeId',
  values: {
    BASIC: { value: 'basic' },
    BUSINESS: { value: 'business' },
  },
});

export const MemberType = new GraphQLObjectType<Member, GraphQLContext>({
  name: 'Member',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    discount: { type: new GraphQLNonNull(GraphQLFloat) },
    postsLimitPerMonth: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

export const PostType = new GraphQLObjectType<Post, GraphQLContext>({
  name: 'Post',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

const QueryType = new GraphQLObjectType<unknown, GraphQLContext>({
  name: 'Query',
  fields: () => ({
    memberTypes: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(MemberType))),
      resolve: async (_src, _args, { prisma }) => {
        return prisma.memberType.findMany();
      },
    },

    posts: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostType))),
      resolve: async (_src, _args, { prisma }) => {
        return prisma.post.findMany();
      },
    },

    users: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserType))),
      resolve: async (_src, _args, { prisma }) => {
        return prisma.user.findMany();
      },
    },

    profiles: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(ProfileType))),
      resolve: async (_src, _args, { prisma }) => {
        return prisma.profile.findMany();
      },
    },
  }),
});

const schema = new GraphQLSchema({
  query: QueryType,
});
