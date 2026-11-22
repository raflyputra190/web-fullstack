-- CreateTable
CREATE TABLE "Buku" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "sudahDibaca" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Buku_pkey" PRIMARY KEY ("id")
);
