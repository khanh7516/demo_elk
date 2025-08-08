-- CreateTable
CREATE TABLE "public"."Champion" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "apiname" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "difficulty" INTEGER NOT NULL,
    "herotype" TEXT NOT NULL,
    "alttype" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "rangetype" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "patch" TEXT NOT NULL,
    "changes" TEXT NOT NULL,
    "role" TEXT[],
    "client_positions" TEXT[],
    "external_positions" TEXT[],
    "damage" INTEGER NOT NULL,
    "toughness" INTEGER NOT NULL,
    "control" INTEGER NOT NULL,
    "mobility" INTEGER NOT NULL,
    "utility" INTEGER NOT NULL,
    "style" INTEGER NOT NULL,
    "adaptivetype" TEXT NOT NULL,

    CONSTRAINT "Champion_pkey" PRIMARY KEY ("id")
);
