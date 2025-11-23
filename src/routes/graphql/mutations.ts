import type { Post, Profile, User } from '@prisma/client';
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
import { MemberTypeIdType, PostType, ProfileType, UserType } from './query.js';
import { randomUUID } from 'node:crypto';
import { UUIDType } from './types/uuid.js';

export const CreateUserInput = new GraphQLInputObjectType({
  name: 'CreateUserInput',
  fields: () => ({
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
  }),
});

export const CreateProfileInput = new GraphQLInputObjectType({
  name: 'CreateProfileInput',
  fields: () => ({
    isMale: { type: new GraphQLNonNull(GraphQLBoolean) },
    yearOfBirth: { type: new GraphQLNonNull(GraphQLInt) },
    memberTypeId: { type: new GraphQLNonNull(MemberTypeIdType) },
    userId: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

export const CreatePostInput = new GraphQLInputObjectType({
  name: 'CreatePostInput',
  fields: () => ({
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    authorId: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

const ChangeUserInput = new GraphQLInputObjectType({
  name: 'ChangeUserInput',
  fields: () => ({
    name: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

const ChangeProfileInput = new GraphQLInputObjectType({
  name: 'ChangeProfileInput',
  fields: () => ({
    isMale: { type: GraphQLBoolean },
    userId: { type: GraphQLString },
  }),
});

const ChangePostInput = new GraphQLInputObjectType({
  name: 'ChangePostInput',
  fields: () => ({
    title: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

export const MutationType = new GraphQLObjectType<unknown, GraphQLContext>({
  name: 'Mutation',
  fields: () => ({
    createUser: {
      type: new GraphQLNonNull(UserType),
      args: {
        dto: { type: new GraphQLNonNull(CreateUserInput) },
      },
      resolve: async (_src, { dto }: { dto: Omit<User, 'id'> }, { prisma }) => {
        const user: User = {
          id: randomUUID(),
          ...dto,
        };
        const created = await prisma.user.create({
          data: user,
        });
        return created;
      },
    },
    createPost: {
      type: new GraphQLNonNull(PostType),
      args: {
        dto: { type: new GraphQLNonNull(CreatePostInput) },
      },
      resolve: async (_src, { dto }: { dto: Omit<Post, 'id'> }, { prisma }) => {
        const post: Post = {
          id: randomUUID(),
          ...dto,
        };
        const created = await prisma.post.create({
          data: post,
        });
        return created;
      },
    },
    createProfile: {
      type: new GraphQLNonNull(ProfileType),
      args: {
        dto: { type: new GraphQLNonNull(CreateProfileInput) },
      },
      resolve: async (_src, { dto }: { dto: Omit<Profile, 'id'> }, { prisma }) => {
        const profile: Profile = {
          id: randomUUID(),
          ...dto,
        };
        const created = await prisma.profile.create({
          data: profile,
        });
        return created;
      },
    },
    deletePost: {
      type: UUIDType,
      args: { id: { type: UUIDType } },
      resolve: async (_, { id }, { prisma }) => {
        await prisma.post.delete({ where: { id: id } });
        return id;
      },
    },
    deleteProfile: {
      type: UUIDType,
      args: { id: { type: UUIDType } },
      resolve: async (_, { id }, { prisma }) => {
        await prisma.profile.delete({ where: { id: id } });
        return id;
      },
    },
    deleteUser: {
      type: UUIDType,
      args: { id: { type: UUIDType } },
      resolve: async (_, { id }, { prisma }) => {
        await prisma.user.delete({ where: { id: id } });
        return id;
      },
    },
    changePost: {
      type: new GraphQLNonNull(PostType),
      args: {
        id: { type: UUIDType },
        dto: { type: new GraphQLNonNull(ChangePostInput) },
      },
      resolve: async (_, { id, dto }, { prisma }) => {
        return await prisma.post.update({
          where: {
            id: id,
          },
          data: dto,
        });
      },
    },

    changeProfile: {
      type: new GraphQLNonNull(ProfileType),
      args: {
        id: { type: UUIDType },
        dto: { type: new GraphQLNonNull(ChangeProfileInput) },
      },
      resolve: async (_, { id, dto }, { prisma }) => {
        return await prisma.profile.update({
          where: {
            id: id,
          },
          data: dto,
        });
      },
    },

    changeUser: {
      type: new GraphQLNonNull(UserType),
      args: {
        id: { type: UUIDType },
        dto: { type: new GraphQLNonNull(ChangeUserInput) },
      },
      resolve: async (_, { id, dto }, { prisma }) => {
        return await prisma.user.update({
          where: {
            id: id,
          },
          data: dto,
        });
      },
    },

    subscribeTo: {
      type: UUIDType,
      args: { userId: { type: UUIDType }, authorId: { type: UUIDType } },
      resolve: async (_, { userId, authorId }, { prisma }) => {
        await prisma.subscribersOnAuthors.create({
          data: {
            subscriberId: userId,
            authorId: authorId,
          },
        });
      },
    },
    unsubscribeFrom: {
      type: UUIDType,
      args: { userId: { type: UUIDType }, authorId: { type: UUIDType } },
      resolve: async (_, { userId, authorId }, { prisma }) => {
        await prisma.subscribersOnAuthors.delete({
          where: {
            subscriberId_authorId: {
              subscriberId: userId,
              authorId: authorId,
            },
          },
        });
      },
    },
  }),
});
