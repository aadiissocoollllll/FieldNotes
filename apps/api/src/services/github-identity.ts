export type GitHubEmail = {
  email: string;
  verified: boolean;
  primary: boolean;
};

export function verifiedPrimaryGitHubEmail(emails: GitHubEmail[]): string | null {
  const email = emails.find((item) => item.verified && item.primary && item.email.trim())?.email.trim();
  return email ? email.toLowerCase() : null;
}
