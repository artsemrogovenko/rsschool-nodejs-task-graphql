import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import {
  graphql,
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
import { UUIDType } from './types/uuid.js';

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
      console.log(result ? '' : result);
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
    id: { type: new GraphQLNonNull(UUIDType) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
    profile: {
      type: ProfileType,
      resolve: async (src, _, { prisma }) => {
        return prisma.profile.findUnique({
          where: { userId: src.id },
        });
      },
    },
    posts: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostType))),
      resolve: async (src, _, { prisma }) => {
        return prisma.post.findMany({
          where: { authorId: src.id },
        });
      },
    },
    userSubscribedTo: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserType))),
      resolve: async (src, _, { prisma }) => {
        const subscribers = await prisma.subscribersOnAuthors.findMany({
          where: { subscriberId: src.id },
          select: { authorId: true },
        });

        const ids = subscribers.map((sub) => sub.authorId);

        return prisma.user.findMany({
          where: { id: { in: ids } },
        });
      },
    },

    subscribedToUser: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserType))),
      resolve: async (src, _, { prisma }) => {
        const subscribers = await prisma.subscribersOnAuthors.findMany({
          where: { authorId: src.id },
          select: { subscriberId: true },
        });

        const ids = subscribers.map((sub) => sub.subscriberId);

        return prisma.user.findMany({
          where: { id: { in: ids } },
        });
      },
    },
  }),
});

export const ProfileType = new GraphQLObjectType<Profile, GraphQLContext>({
  name: 'Profile',
  fields: () => ({
    id: { type: new GraphQLNonNull(UUIDType) },
    isMale: { type: new GraphQLNonNull(GraphQLBoolean) },
    yearOfBirth: { type: new GraphQLNonNull(GraphQLInt) },
    memberType: {
      type: new GraphQLNonNull(MemberType),
      resolve: async (src, _, { prisma }) => {
        return prisma.profile.findUnique({ where: { id: src.id } }).memberType();
      },
    },
  }),
});

export const MemberTypeIdType = new GraphQLEnumType({
  name: 'MemberTypeId',
  values: {
    BASIC: { value: 'BASIC' },
    BUSINESS: { value: 'BUSINESS' },
  },
});

export const MemberType = new GraphQLObjectType<Member, GraphQLContext>({
  name: 'Member',
  fields: () => ({
    id: { type: new GraphQLNonNull(MemberTypeIdType) },
    discount: { type: new GraphQLNonNull(GraphQLFloat) },
    postsLimitPerMonth: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

export const PostType = new GraphQLObjectType<Post, GraphQLContext>({
  name: 'Post',
  fields: () => ({
    id: { type: new GraphQLNonNull(UUIDType) },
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

    memberType: {
      type: new GraphQLNonNull(MemberType),
      args: {
        id: { type: new GraphQLNonNull(MemberTypeIdType) },
      },
      resolve: async (_src, args, { prisma }) => {
        return await prisma.memberType.findUnique({ where: { id: args.id } });
      },
    },

    post: {
      type: PostType,
      args: {
        id: { type: new GraphQLNonNull(UUIDType) },
      },
      resolve: async (_src, args, { prisma }) => {
        return (await prisma.post.findUnique({ where: { id: args.id } })) || null;
      },
    },

    user: {
      type: UserType,
      args: {
        id: { type: new GraphQLNonNull(UUIDType) },
      },
      resolve: async (_src, args, { prisma }) => {
        return (await prisma.user.findUnique({ where: { id: args.id } })) || null;
      },
    },

    profile: {
      type: ProfileType,
      args: {
        id: { type: new GraphQLNonNull(UUIDType) },
      },
      resolve: async (_src, args, { prisma }) => {
        return (await prisma.profile.findUnique({ where: { id: args.id } })) || null;
      },
    },
  }),
});

const schema = new GraphQLSchema({
  query: QueryType,
});
