import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

const Home = lazy(() => import('../pages/Home.jsx'));
const Login = lazy(() => import('../pages/Login.jsx'));
const Register = lazy(() => import('../pages/Register.jsx'));
const Placeholder = lazy(() => import('../pages/Placeholder.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

const publicPages = [
  ['quality-model', 'Quality Model'],
  ['about', 'About'],
];
const memberPages = [
  ['gates', 'Quality Gates'],
  ['gates/:stage', 'Gate Detail'],
  ['dashboard', 'Dashboard'],
  ['defects', 'Defects'],
  ['defects/:id', 'Defect Detail'],
  ['state-machine', 'State Machine'],
  ['state-machine/:contentId', 'Content History'],
  ['tests', 'Test Results'],
  ['improvements', 'Improvements'],
];
const editorPages = [
  ['defects/new', 'New Defect'],
  ['improvements/new', 'New Improvement'],
];
const adminPages = [['admin/users', 'User Management']];

const render = (list) =>
  list.map(([path, title]) => <Route key={path} path={path} element={<Placeholder title={title} />} />);

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading…</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          {render(publicPages)}
          <Route element={<ProtectedRoute />}>{render(memberPages)}</Route>
          <Route element={<ProtectedRoute roles={['admin', 'editor']} />}>{render(editorPages)}</Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>{render(adminPages)}</Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}