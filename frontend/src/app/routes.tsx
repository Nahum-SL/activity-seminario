import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/shared/components/layouts/AppLayout';
import { HomePage } from './HomePage';
// VIEWS
import { EmployeesPage } from '@/modules/employees';
import { ElectionsPage } from '@/modules/elections';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'employees', element: <EmployeesPage /> },
      { path: 'elections', element: <ElectionsPage /> },      { path: '*', element: <p>Página no encontrada.</p> },
    ],
  },
]);