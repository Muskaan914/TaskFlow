import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import { TasksProvider } from '../context/TasksContext';

export default function DashboardLayout() {
  const [menu, setMenu] = useState(false);
  return (
    <TasksProvider>
      <div className="min-h-screen">
        <Sidebar open={menu} onClose={() => setMenu(false)} />
        <div className="lg:pl-64">
          <Navbar onMenu={() => setMenu(true)} />
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8"><Outlet /></main>
        </div>
      </div>
      <TaskModal />
      <TaskDetailModal />
    </TasksProvider>
  );
}
