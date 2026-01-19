
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import Dashboard from './components/Dashboard';
import Backlog from './components/Backlog';
import AIChat from './components/AIChat';
import CRM from './components/CRM';
import Login from './components/Login';
import { INITIAL_FEATURES, INITIAL_TASKS, INITIAL_CLIENTS } from './constants';
import { Task, FeatureIdea, User, WorkspaceConfig, Account, Client, ClientStage } from './types';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('tasks');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [workspaceConfig, setWorkspaceConfig] = useState<WorkspaceConfig | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [features, setFeatures] = useState<FeatureIdea[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const savedAccounts = localStorage.getItem('nolax_accounts');
    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts));
    }

    const savedAuth = localStorage.getItem('nolax_auth');
    const savedConfig = localStorage.getItem('nolax_config');
    
    if (savedAuth && savedConfig) {
      const user = JSON.parse(savedAuth);
      setCurrentUser(user);
      setWorkspaceConfig(JSON.parse(savedConfig));
      setIsAuthenticated(true);
      
      const savedTasks = localStorage.getItem(`nolax_tasks_${user.id}`);
      const savedFeatures = localStorage.getItem(`nolax_features_${user.id}`);
      const savedClients = localStorage.getItem(`nolax_clients_${user.id}`);
      
      setTasks(savedTasks ? JSON.parse(savedTasks) : INITIAL_TASKS);
      setFeatures(savedFeatures ? JSON.parse(savedFeatures) : INITIAL_FEATURES);
      setClients(savedClients ? JSON.parse(savedClients) : INITIAL_CLIENTS);
    }
  }, []);

  const saveTasks = (t: Task[]) => {
    if (!currentUser) return;
    setTasks(t);
    localStorage.setItem(`nolax_tasks_${currentUser.id}`, JSON.stringify(t));
  };

  const saveFeatures = (f: FeatureIdea[]) => {
    if (!currentUser) return;
    setFeatures(f);
    localStorage.setItem(`nolax_features_${currentUser.id}`, JSON.stringify(f));
  };

  const saveClients = (c: Client[]) => {
    if (!currentUser) return;
    setClients(c);
    localStorage.setItem(`nolax_clients_${currentUser.id}`, JSON.stringify(c));
  };

  const handleLogin = (user: User, config: WorkspaceConfig) => {
    setCurrentUser(user);
    setWorkspaceConfig(config);
    setIsAuthenticated(true);
    localStorage.setItem('nolax_auth', JSON.stringify(user));
    localStorage.setItem('nolax_config', JSON.stringify(config));

    const savedTasks = localStorage.getItem(`nolax_tasks_${user.id}`);
    const savedFeatures = localStorage.getItem(`nolax_features_${user.id}`);
    const savedClients = localStorage.getItem(`nolax_clients_${user.id}`);
    
    setTasks(savedTasks ? JSON.parse(savedTasks) : INITIAL_TASKS);
    setFeatures(savedFeatures ? JSON.parse(savedFeatures) : INITIAL_FEATURES);
    setClients(savedClients ? JSON.parse(savedClients) : INITIAL_CLIENTS);
  };

  const handleSignup = (account: Account) => {
    const updatedAccounts = [...accounts, account];
    setAccounts(updatedAccounts);
    localStorage.setItem('nolax_accounts', JSON.stringify(updatedAccounts));
    
    localStorage.setItem(`nolax_tasks_${account.id}`, JSON.stringify(INITIAL_TASKS));
    localStorage.setItem(`nolax_features_${account.id}`, JSON.stringify(INITIAL_FEATURES));
    localStorage.setItem(`nolax_clients_${account.id}`, JSON.stringify(INITIAL_CLIENTS));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setWorkspaceConfig(null);
    setTasks([]);
    setFeatures([]);
    setClients([]);
    localStorage.removeItem('nolax_auth');
    localStorage.removeItem('nolax_config');
  };

  // Task Actions
  const addTask = (title: string, isCritical: boolean) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      isCritical,
      done: false,
      createdAt: new Date().toISOString()
    };
    saveTasks([newTask, ...tasks]);
  };
  const toggleTask = (id: string) => saveTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id: string) => saveTasks(tasks.filter(t => t.id !== id));

  // Feature Actions
  const addFeature = (feat: Omit<FeatureIdea, 'id' | 'createdAt'>) => {
    const newFeat: FeatureIdea = {
      ...feat,
      id: `f-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString()
    };
    saveFeatures([newFeat, ...features]);
  };
  const updateFeatureStatus = (id: string, status: FeatureIdea['status']) => 
    saveFeatures(features.map(f => f.id === id ? { ...f, status } : f));
  const deleteFeature = (id: string) => saveFeatures(features.filter(f => f.id !== id));

  // Client Actions
  const addClient = (name: string, industry: string, email: string) => {
    const newClient: Client = {
      id: `c-${Math.random().toString(36).substr(2, 5)}`,
      name,
      industry,
      contactEmail: email,
      stage: ClientStage.LEAD,
      frictionPoints: [],
      lastActive: 'Just now'
    };
    saveClients([newClient, ...clients]);
  };
  const updateClientStage = (clientId: string, stage: ClientStage) => 
    saveClients(clients.map(c => c.id === clientId ? { ...c, stage, lastActive: 'Recently' } : c));
  const addFrictionPoint = (clientId: string, description: string) => {
    saveClients(clients.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          lastActive: 'Just now',
          frictionPoints: [...c.frictionPoints, {
            id: Math.random().toString(36).substr(2, 9),
            description,
            timestamp: new Date().toISOString()
          }]
        };
      }
      return c;
    }));
  };

  if (!isAuthenticated) {
    return (
      <Login 
        onLogin={handleLogin} 
        onSignup={handleSignup} 
        existingAccounts={accounts} 
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'tasks':
        return <Dashboard tasks={tasks} onAddTask={addTask} onToggleTask={toggleTask} onDeleteTask={deleteTask} />;
      case 'backlog':
        return <Backlog features={features} onAddFeature={addFeature} onUpdateStatus={updateFeatureStatus} onDeleteFeature={deleteFeature} />;
      case 'research':
        return <AIChat />;
      case 'clients':
        return <CRM clients={clients} updateClientStage={updateClientStage} addFrictionPoint={addFrictionPoint} onAddClient={addClient} />;
      default:
        return <Dashboard tasks={tasks} onAddTask={addTask} onToggleTask={toggleTask} onDeleteTask={deleteTask} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userName={currentUser?.name}
        onLogout={handleLogout}
      />
      
      <main className="mt-16 flex-1 h-[calc(100vh-4rem)] overflow-y-auto custom-scrollbar">
        <div className="max-w-[1400px] mx-auto p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
