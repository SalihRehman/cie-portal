import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';


const Home = lazy(() => import('../pages/Home.jsx'));
const Login = lazy(() => import('../pages/Login.jsx'));
const Register = lazy(() => import('../pages/Register.jsx'));
const QualityModel = lazy(() => import('../pages/QualityModel.jsx'));
const About = lazy(() => import('../pages/About.jsx'));
const StateMachine = lazy(() => import('../pages/StateMachine.jsx'));
const StateHistory = lazy(() => import('../pages/StateHistory.jsx'));
const Defects = lazy(() => import('../pages/Defects.jsx'));
const DefectNew = lazy(() => import('../pages/DefectNew.jsx'));
const DefectDetail = lazy(() => import('../pages/DefectDetail.jsx'));
const Improvements = lazy(() => import('../pages/Improvements.jsx'));
const ImprovementNew = lazy(() => import('../pages/ImprovementNew.jsx'));
const Placeholder = lazy(() => import('../pages/Placeholder.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));
const Gates = lazy(() => import('../pages/Gates.jsx'));
const GateDetail = lazy(() => import('../pages/GateDetail.jsx'));

const memberPlaceholders = [
  ['dashboard', 'Dashboard'],
  ['tests', 'Test Results'],
];
const adminPlaceholders = [['admin/users', 'User Management']];

const placeholders = (list) =>
  list.map(([path, title]) => <Route key={path} path={path} element={<Placeholder title={title} />} />);

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading…</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="quality-model" element={<QualityModel />} />
          <Route path="about" element={<About />} />
          <Route element={<ProtectedRoute />}>
          <Route path="gates" element={<Gates />} />
<Route path="gates/:stage" element={<GateDetail />} />
            <Route path="state-machine" element={<StateMachine />} />
            <Route path="state-machine/:contentId" element={<StateHistory />} />
            <Route path="defects" element={<Defects />} />
            <Route path="defects/:id" element={<DefectDetail />} />
            <Route path="improvements" element={<Improvements />} />
            {placeholders(memberPlaceholders)}
          </Route>
          <Route element={<ProtectedRoute roles={['admin', 'editor']} />}>
            <Route path="defects/new" element={<DefectNew />} />
            <Route path="improvements/new" element={<ImprovementNew />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>{placeholders(adminPlaceholders)}</Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}