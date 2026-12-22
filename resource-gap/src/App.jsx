import './App.css'
import { useState } from 'react';
import ResourceSearch from './pages/ResourceSearch';
import Documents from './pages/Documents';
import MyResources from './pages/MyResources';
import CreateResource from './pages/CreateResource';
import Administration from './pages/Administration';
import LogIn from './pages/LogIn';
import LogOut from './pages/LogOut';
import SignUp from './pages/SignUp';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastContainer } from 'react-toastify';

function AppContent() {
  const { user, loading } = useAuth();
  const [isAdmin] = useState(false);

  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Search</NavLink>
        <NavLink to="/documents">Documents</NavLink>
        <NavLink to="/profile">My Resources</NavLink>
        <NavLink to="/create">Create</NavLink>
        {isAdmin && (
          <NavLink to="administration">Admin</NavLink>
        )}
        {!loading && (user
          ? <NavLink to="/logout">Log out</NavLink>
          : <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<ResourceSearch/>}/>
        <Route path="/documents" element={<Documents/>}/>
        <Route path="/profile" element={<MyResources/>}/>
        <Route path="/create" element={<CreateResource/>}/>
        <Route path="/administration" element={<Administration/>}/>
        <Route path="/login" element={<LogIn/>}/>
        <Route path="/logout" element={<LogOut/>}/>
        <Route path="/signup" element={<SignUp/>}/>
      </Routes>
    </BrowserRouter>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
      <ToastContainer />
    </AuthProvider>
  )
}

export default App
