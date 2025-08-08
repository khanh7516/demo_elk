/*
  Warnings:

  - Added the required column `id_champion` to the `Champion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
CREATE SEQUENCE "public".champion_id_seq;
ALTER TABLE "public"."Champion" ADD COLUMN     "id_champion" INTEGER NOT NULL,
ALTER COLUMN "id" SET DEFAULT nextval('"public".champion_id_seq');
ALTER SEQUENCE "public".champion_id_seq OWNED BY "public"."Champion"."id";
