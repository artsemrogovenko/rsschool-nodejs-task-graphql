import type { PrismaClient } from '@prisma/client';

export type Member = {
  id: MemberTypeId;
  discount: number;
  postsLimitPerMonth: number;
};

enum MemberTypeId {
  BASIC,
  BUSINESS,
}

export type Post = {
  id: string;
  title: string;
  content: string;
};

export type User = {
  id: string;
  name: string;
  balance: number;
  profile: Profile;
  posts: Post[];
  userSubscribedTo: User[];
  subscribedToUser: User[];
};

export type Profile = {
  id: string;
  isMale: boolean;
  yearOfBirth: number;
  memberType: Member;
};

export interface GraphQLContext {
  prisma: PrismaClient;
}
