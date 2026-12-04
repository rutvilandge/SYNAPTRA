ALTER TABLE "Document" ADD COLUMN "storageData" BYTEA;
ALTER TABLE "RetrievalRecord" ADD COLUMN "conversationId" TEXT;
ALTER TABLE "RetrievalRecord" ADD CONSTRAINT "RetrievalRecord_conversationId_fkey"
  FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
