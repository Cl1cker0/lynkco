import { Suspense } from "react";
import { LeadsView } from "@/components/crm/LeadsView";

export const instant = false;

export const metadata = { title: "Leads" };

export default function Page() {
  return (
    <Suspense>
      <LeadsView />
    </Suspense>
  );
}
