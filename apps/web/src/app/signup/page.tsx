import { redirect } from "next/navigation";

export default function SignupRedirectPage() {
  redirect("/signin?create=1");
}
