"use client";

import type { AuthUser } from "@/lib/auth/types";
import type { ReactNode } from "react";
import { ConsultantShell } from "./ConsultantShell";
import {
  getConsultantSection,
  type ConsultantSection,
} from "./navigation";
import { ConsultantProfileKycView } from "./pages/ConsultantProfileKycView";
import { ConsultantOverviewPage } from "./pages/ConsultantOverviewPage";
import { ConsultantCoursesPage } from "./pages/ConsultantCoursesPage";
import { ConsultantEarningsPage } from "./pages/ConsultantEarningsPage";
import { ConsultantSessionsPage } from "./pages/ConsultantSessionsPage";
import { ConsultantAdvisoryPage } from "./pages/ConsultantAdvisoryPage";
import { ConsultantDealRoomPage } from "./pages/ConsultantDealRoomPage";
import { ConsultantClientsPage } from "./pages/ConsultantClientsPage";
import { ConsultantReportsPage } from "./pages/ConsultantReportsPage";

export function ConsultantWorkspace({
  user,
  section,
  onSignOut,
  isSigningOut,
}: {
  user: AuthUser;
  section?: string;
  onSignOut: () => void;
  isSigningOut: boolean;
}) {
  const activeSection = getConsultantSection(section);

  let content: ReactNode;

  if (activeSection === "courses") {
    content = <ConsultantCoursesPage user={user} />;
  } else if (activeSection === "earnings") {
    content = <ConsultantEarningsPage user={user} />;
  } else if (activeSection === "calendar") {
    content = <ConsultantSessionsPage user={user} />;
  } else if (activeSection === "advisory") {
    content = <ConsultantAdvisoryPage user={user} />;
  } else if (activeSection === "deal-room") {
    content = <ConsultantDealRoomPage user={user} />;
  } else if (activeSection === "clients") {
    content = <ConsultantClientsPage user={user} />;
  } else if (activeSection === "reports") {
    content = <ConsultantReportsPage user={user} />;
  } else if (activeSection === "profile") {
    content = <ConsultantProfileKycView user={user} initialTab="profile" />;
  } else if (activeSection === "kyc") {
    content = <ConsultantProfileKycView user={user} initialTab="kyc" />;
  } else {
    content = <ConsultantOverviewPage user={user} />;
  }

  return (
    <ConsultantShell
      user={user}
      activeSection={activeSection}
      onSignOut={onSignOut}
      isSigningOut={isSigningOut}
    >
      {content}
    </ConsultantShell>
  );
}
