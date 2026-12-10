import { createBrowserRouter } from "react-router";
// LAYOUTS
import { AppLayout } from "@/shared/components/layouts/AppLayout";
// VIEWS
import { HomePage } from "./HomePage";
// --- MODULES
import { EmployeesPage } from "@/modules/employees";
import { ElectionsPage } from "@/modules/elections";
import { CandidatesPage } from "@/modules/candidates";
import { VotingPage } from "@/modules/voting/views/VotingPage";
import { VoteElectionsPage } from "@/modules/voting/views/VoteElectionsPage";
import { ParticipationPage } from "@/modules/participation";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "employees", element: <EmployeesPage /> },
      { path: "elections", element: <ElectionsPage /> },
      { path: "elections/:electionId/candidates", element: <CandidatesPage /> },
      { path: "vote", element: <VoteElectionsPage /> },
      { path: "vote/:electionId", element: <VotingPage /> },
      { path: 'participation', element: <ParticipationPage /> },

      { path: "*", element: <p>Página no encontrada.</p> },
    ],
  },
]);
