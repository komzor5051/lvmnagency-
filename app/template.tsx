import type { ReactNode } from "react";

// Keep the route transition out of the layout of sticky purchase controls.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="ed-navigation-progress" aria-hidden="true" />
      {children}
    </>
  );
}
