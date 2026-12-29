import { type ReactNode, Suspense } from "react";
import { getUser } from "@/lib/auth/session";

type SessionSwitchProps = { visitor: ReactNode; member: ReactNode };

/** Shows one thing to visitors and another to people who are logged in. */
export function SessionSwitch({ visitor, member }: SessionSwitchProps) {
  return (
    // Keeps the space, without showing the wrong one first.
    <Suspense fallback={<div className="invisible contents">{visitor}</div>}>
      <Current visitor={visitor} member={member} />
    </Suspense>
  );
}

async function Current({ visitor, member }: SessionSwitchProps) {
  // The rest of the page still works when the backend is down.
  const user = await getUser().catch(() => null);
  return user ? member : visitor;
}
