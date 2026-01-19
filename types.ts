
export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  CRITICAL = 'Critical'
}

export interface FeatureIdea {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: 'Pending' | 'Planned' | 'In-Progress' | 'Done';
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  isCritical: boolean;
  done: boolean;
  createdAt: string;
}

export type MorningTask = Task;

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Account extends User {
  passwordHash: string; // Simulating for mock purposes
}

export interface WorkspaceConfig {
  environment: string;
}

export enum ClientStage {
  LEAD = 'Lead',
  ONBOARDING = 'Onboarding',
  ACTIVE = 'Active',
  CHURNED = 'Churned'
}

export interface FrictionPoint {
  id: string;
  description: string;
  timestamp: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  stage: ClientStage;
  contactEmail: string;
  frictionPoints: FrictionPoint[];
  lastActive: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
}
