-- CreateIndex
CREATE INDEX "Note_authorId_idx" ON "Note"("authorId");
CREATE INDEX "Note_type_idx" ON "Note"("type");
CREATE INDEX "Note_createdAt_idx" ON "Note"("createdAt");
CREATE INDEX "Note_type_createdAt_idx" ON "Note"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Device_ownerId_idx" ON "Device"("ownerId");
CREATE INDEX "Device_online_idx" ON "Device"("online");

-- CreateIndex
CREATE INDEX "Event_ownerId_idx" ON "Event"("ownerId");
CREATE INDEX "Event_createdById_idx" ON "Event"("createdById");
CREATE INDEX "Event_reminderMinutes_idx" ON "Event"("reminderMinutes");
CREATE INDEX "Event_start_end_idx" ON "Event"("start", "end");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "VaultAccount_ownerId_updatedAt_idx" ON "VaultAccount"("ownerId", "updatedAt");
