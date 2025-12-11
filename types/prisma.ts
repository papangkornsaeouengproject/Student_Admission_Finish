import { User, StudentProfile as PrismaStudentProfile } from '@prisma/client';

// This combines the Prisma-generated StudentProfile with the User model.
export type StudentProfileWithUser = PrismaStudentProfile & {
  user: User;
};

// You can re-export the Prisma types if you want to import them from a single place.
export type StudentProfile = PrismaStudentProfile;

// Re-export the User type so it can be imported from this module.
export type { User };

// The list of fields from your original file can be represented as a type.
// This could be useful for form data or API validation.
export interface StudentProfileInput {
  firstName?: string | null;
  lastName?: string | null;
  dateofbirth?: string | null;
  lasercode?: string | null;
  province?: string | null;
  school?: string | null;
  gpaxScore?: number | null;
  mathScore?: number | null;
  scienceScore?: number | null;
  englishScore?: number | null;
  pdpaAccepted?: boolean;
  // Add other fields from your context if needed
  // district?: string | null;
  // amphoe?: string | null;
  // ... and so on
}

// It seems you might have an index file in `types` folder.
// If so, you should export these types from there.
// For example, in `types/index.ts`:
// export * from './prisma';