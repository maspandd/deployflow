import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useStore, type ProjectStatus } from '../store/useStore';
import { Release } from './Release';
import { Checklist } from './Checklist';
import { Parameters } from './Parameters';
import { Summary } from './Summary';
import { Button } from '../components/ui/Button';
import { ChevronLeft, FileText, ClipboardList, Settings, CheckCircle2, XCircle, PlaySquare, Printer } from 'lucide-react';

const tabs = [
  { id: 'summary', label: 'Summary & Sign-off', icon: Printer },
  { id: 'release', label: 'Release Document', icon: FileText },
  { id: 'checklist', label: 'Deployment Checklist', icon: ClipboardList },
  { id: 'parameters', label: 'Object & Parameters', icon: Settings },
];

const statusColors: Record<ProjectStatus, string> = {
  'Draft': 'bg-slate-100 text-slate-700 border-slate-200',
  'Pending Review': 'bg-amber-100 text-amber-700 border-amber-200',
  'Approved': 'bg-blue-100 text-blue-700 border-blue-200',
  'Rejected': 'bg-red-100 text-red-700 border-red-200',
  'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, currentUser, updateProjectStatus } = useStore();
  const [activeTab, setActiveTab] = useState('release');

  const project = projects.find(p => p.id === id);

  if (!project || !id) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-slate-900">Project Not Found</h2>
        <Button onClick={() => navigate('/')} className="mt-4" variant="secondary">Back to Dashboard</Button>
      </div>
    );
  }

  // Permission Logic
  const role = currentUser?.role;
  const isDraft = project.status === 'Draft';
  const isPending = project.status === 'Pending Review';
  const isApproved = project.status === 'Approved';
  const isRejected = project.status === 'Rejected';
  
  // Can Edit? Only Requestor in Draft or Rejected state
  const canEdit = role === 'Requestor' && (isDraft || isRejected);
  
  // Actions
  const handleStatusChange = (newStatus: ProjectStatus) => {
    if (currentUser) {
      updateProjectStatus(project.id, newStatus, currentUser.id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
        <button 
          onClick={() => navigate('/')}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{project.title}</h1>
            <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${statusColors[project.status]}`}>
              {project.status}
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Created on {new Date(project.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Workflow Actions */}
        <div className="flex items-center gap-2">
          {role === 'Requestor' && (isDraft || isRejected) && (
            <Button onClick={() => handleStatusChange('Pending Review')} className="bg-primary-600">
              <PlaySquare className="w-4 h-4 mr-2" />
              Submit for Review
            </Button>
          )}

          {role === 'Reviewer' && isPending && (
            <>
              <Button onClick={() => handleStatusChange('Approved')} className="bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 text-white border-transparent">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Approve
              </Button>
              <Button onClick={() => handleStatusChange('Rejected')} className="bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white border-transparent">
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
            </>
          )}

          {role === 'Implementor' && isApproved && (
            <Button onClick={() => handleStatusChange('Completed')} className="bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white border-transparent">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Mark as Completed
            </Button>
          )}
        </div>
      </div>

      {/* Warning Banners */}
      {!canEdit && role === 'Requestor' && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm flex items-center gap-2">
          Project is locked for editing while in <strong>{project.status}</strong> state.
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive 
                  ? 'border-primary-600 text-primary-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'summary' && <Summary projectId={id} />}
        {activeTab === 'release' && <Release projectId={id} canEdit={canEdit} />}
        {activeTab === 'checklist' && <Checklist projectId={id} canEdit={canEdit} />}
        {activeTab === 'parameters' && <Parameters projectId={id} canEdit={canEdit} />}
      </div>
    </div>
  );
}
