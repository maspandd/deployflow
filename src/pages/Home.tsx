import { useState } from 'react';
import { useStore, type ProjectStatus } from '../store/useStore';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, FolderOpen, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const statusColors: Record<ProjectStatus, string> = {
  'Draft': 'bg-slate-100 text-slate-700 border-slate-200',
  'Pending Review': 'bg-amber-100 text-amber-700 border-amber-200',
  'Approved': 'bg-blue-100 text-blue-700 border-blue-200',
  'Rejected': 'bg-red-100 text-red-700 border-red-200',
  'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export function Home() {
  const { projects, currentUser, addProject } = useStore();
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Filter projects relative to the role.
  const myProjects = projects.filter(p => {
    if (currentUser?.role === 'Requestor') return p.requestorId === currentUser.id;
    if (currentUser?.role === 'Reviewer') return p.status === 'Pending Review' || p.reviewerId === currentUser.id;
    if (currentUser?.role === 'Implementor') return p.status === 'Approved' || p.status === 'Completed';
    return true;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim() || !currentUser) return;
    addProject(newProjectTitle, currentUser.id);
    setNewProjectTitle('');
    setIsCreating(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">DeployFlow Projects</h1>
          <p className="text-slate-500 mt-1">Manage all deployment phases and sign-offs.</p>
        </div>
        
        {currentUser?.role === 'Requestor' && (
          <Button onClick={() => setIsCreating(!isCreating)} className="gap-2">
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        )}
      </div>

      {isCreating && currentUser?.role === 'Requestor' && (
        <div className="bg-white p-6 rounded-2xl border border-primary-200 shadow-sm mb-8 animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleCreateProject} className="flex gap-4 items-end">
            <div className="flex-1">
              <Input 
                label="Project Title" 
                placeholder="e.g. Q3 Finance Module Release"
                value={newProjectTitle}
                onChange={e => setNewProjectTitle(e.target.value)}
                required
                autoFocus
              />
            </div>
            <Button type="submit">Create</Button>
            <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
          </form>
        </div>
      )}

      {myProjects.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 border-dashed rounded-3xl">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No Projects Found</h3>
          <p className="text-slate-500 mt-1">
            {currentUser?.role === 'Requestor' 
              ? "Get started by creating a new deployment project." 
              : "There are no projects requiring your attention right now."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myProjects.map((project) => (
            <Link 
              key={project.id} 
              to={`/project/${project.id}`}
              className="group block p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary-200 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-slate-900 line-clamp-2">{project.title}</h3>
                <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${statusColors[project.status]} whitespace-nowrap ml-4 flex-shrink-0`}>
                  {project.status}
                </span>
              </div>
              
              <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center text-sm text-slate-500">
                  <Clock className="w-4 h-4 mr-2 text-slate-400" />
                  Last updated {new Date(project.updatedAt).toLocaleDateString()}
                </div>
                
                <div className="flex items-center font-medium text-primary-600 group-hover:text-primary-700 text-sm">
                  View full project details
                  <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
