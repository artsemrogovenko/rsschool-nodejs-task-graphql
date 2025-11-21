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
    userId:{ type: new GraphQLNonNull(GraphQLString) },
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
          data:post,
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
  }),
});
