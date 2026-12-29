ALTER TABLE "User"
ADD COLUMN "githubSubject" TEXT,
ADD COLUMN "ieeeSubject" TEXT;

CREATE UNIQUE INDEX "User_githubSubject_key" ON "User"("githubSubject");
CREATE UNIQUE INDEX "User_ieeeSubject_key" ON "User"("ieeeSubject");

ALTER TABLE "VerificationToken"
ADD COLUMN "targetEmail" TEXT;

ALTER TABLE "User" ADD COLUMN "coverUrl" TEXT;
