/*
  Warnings:

  - Added the required column `updatedAt` to the `StudentProfile` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN     "amphoe" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "district" TEXT,
ADD COLUMN     "englishScore" DOUBLE PRECISION,
ADD COLUMN     "fatherPhone" TEXT,
ADD COLUMN     "fatherWorkPhone" TEXT,
ADD COLUMN     "guardianPhone" TEXT,
ADD COLUMN     "motherPhone" TEXT,
ADD COLUMN     "motherWorkPhone" TEXT,
ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "paymentStatus" TEXT,
ADD COLUMN     "phone1" TEXT,
ADD COLUMN     "phone2" TEXT,
ADD COLUMN     "postalCode" TEXT,
ADD COLUMN     "program1" TEXT,
ADD COLUMN     "program2" TEXT,
ADD COLUMN     "schoolProvince" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
