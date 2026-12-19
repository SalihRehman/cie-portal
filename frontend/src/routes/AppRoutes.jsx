import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout.jsx';

const Home = lazy(() => import('../pages/Home.jsx'));
const Placeholder = lazy(() => import('../pages/Placeholder.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

const pages = [
  ['login', 'Login'],
  ['register', 'Register'],
  ['quality-model', 'Quality Model'],
  ['gates', 'Quality Gates'],
  ['gates/:stage', 'Gate Detail'],
  ['dashboard', 'Dashboard'],
  ['defects', 'Defects'],
  ['defects/new', 'New Defect'],
  ['defects/:id', 'Defect Detail'],
  ['state-machine', 'State Machine'],
  ['state-machine/:contentId', 'Content History'],
  ['tests', 'Test Results'],
  ['improvements', 'Improvements'],
  ['improvements/new', 'New Improvement'],
  ['about', 'About'],
  ['admin/users', 'User Management'],
];

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading…</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          {pages.map(([path, title]) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}