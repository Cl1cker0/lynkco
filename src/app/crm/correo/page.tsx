import { Suspense } from "react";
import { MailView } from "@/components/crm/mail/MailView";

export const instant = false;

export const metadata = { title: "Correo" };

export default function Page() {
  return (
    <Suspense>
      <MailView />
    </Suspense>
  );
}
