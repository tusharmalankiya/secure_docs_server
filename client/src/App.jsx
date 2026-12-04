import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Dashboard from './pages/Dashboard/Dashboard';
import RequireAuth from './components/RequireAuth';
import Login from './pages/Login/Login';
import Signup from './pages/SignUp/SignUp';
import AuthLayout from './layouts/AuthLayout';
import NotFound from './pages/NotFound/NotFound';
import DocsPage from './pages/DocsPage/DocsPage';
import CreateAlbum from './pages/Dashboard/pages/CreateAlbum/CreateAlbum';
import EditAlbum from './pages/Dashboard/pages/EditAlbum/EditAlbum';
import Activation from './pages/Activation/Activation';
import ActivateUsers from './pages/Dashboard/pages/ActivateUsers/ActivateUsers';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/view/docs/:docId" element={<DocsPage />} />
        <Route path="/dashboard" element={<AuthLayout />}>
          <Route
            index
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="create-album"
            element={
              <RequireAuth>
                <CreateAlbum />
              </RequireAuth>
            }
          />
          <Route
            path="albums/:secureLink/edit"
            element={
              <RequireAuth>
                <EditAlbum />
              </RequireAuth>
            }
          />
          {/* <Route
            path="activate-users"
            element={
              <RequireAuth>
                <ActivateUsers />
              </RequireAuth>
            }
          /> */}
          <Route path='activate-users' element={<ActivateUsers />} />
          <Route path="signup" element={<Signup />} />
          <Route path='login' element={<Login />} />
          <Route path='activation' element={
            <RequireAuth>
              <Activation />
            </RequireAuth>
            } />
        </Route>
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;