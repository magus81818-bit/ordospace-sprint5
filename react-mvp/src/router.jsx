import { createHashRouter } from "react-router-dom";

import {
  AppShell,
  AuthScreen,
  NotFoundScreen,
  OverviewScreen,
  RoleWorkspaceScreen,
} from "./App.jsx";

export const router = createHashRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewScreen /> },
      { path: "auth", element: <AuthScreen /> },
      {
        path: "workspace/admin",
        element: <RoleWorkspaceScreen role="admin" />,
      },
      {
        path: "workspace/worker",
        element: <RoleWorkspaceScreen role="worker" />,
      },
      {
        path: "workspace/client",
        element: <RoleWorkspaceScreen role="client" />,
      },
      { path: "*", element: <NotFoundScreen /> },
    ],
  },
]);
