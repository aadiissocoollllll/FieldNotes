import { HttpError } from "../middleware/errors";

type GoogleIdentityAccount = {
  id: string;
  googleSubject: string | null;
  emailVerified?: boolean;
};

export function resolveGoogleAccount<T extends GoogleIdentityAccount>(
  accountBySubject: T | null,
  accountByEmail: T | null
): T | null {
  if (accountBySubject) return accountBySubject;
  if (accountByEmail) {
    if (accountByEmail.emailVerified === false) {
      throw new HttpError(409, "An unverified account exists for this email; verify it first before linking Google");
    }
    return accountByEmail;
  }
  return null;
}
