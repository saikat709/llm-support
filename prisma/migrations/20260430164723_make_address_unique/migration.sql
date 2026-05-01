/*
  Warnings:

  - A unique constraint covering the columns `[address]` on the table `LLMServer` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "LLMServer_address_key" ON "LLMServer"("address");
