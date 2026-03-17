import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Trash2, Calendar } from 'lucide-react';

interface Props {
  projectId: string;
  canEdit: boolean;
}

export function Release({ projectId, canEdit }: Props) {
  const { releaseDocs, addReleaseDoc, deleteReleaseDoc } = useStore();
  
  // Filter docs by project
  const projectDocs = releaseDocs.filter(d => d.projectId === projectId);

  const [purpose, setPurpose] = useState('');
  const [phase, setPhase] = useState('');
  const [objective, setObjective] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose || !phase || !objective) return;
    
    addReleaseDoc({ projectId, purpose, phase, objective });
    setPurpose('');
    setPhase('');
    setObjective('');
  };

  return (
    <div className="space-y-8">
      {canEdit && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Create New Document</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="Phase / Release Name" 
              placeholder="e.g. Phase 2 - Payment Gateway" 
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              required
            />
            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Purpose</label>
              <textarea
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-slate-400 min-h-[100px] resize-y"
                placeholder="Why are we deploying this?"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                required
              />
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Release Objective</label>
              <textarea
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-slate-400 min-h-[100px] resize-y"
                placeholder="What are the specific goals?"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit">Save Document</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {projectDocs.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 border border-slate-200 border-dashed rounded-2xl">
            <p className="text-slate-500 text-sm">No release documents saved yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectDocs.map((doc) => (
              <div key={doc.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-primary-200 transition-colors group">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-slate-900 text-lg">{doc.phase}</h3>
                  {canEdit && (
                    <button 
                      onClick={() => deleteReleaseDoc(doc.id)}
                      className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Purpose</span>
                    <p className="text-sm text-slate-700 mt-1 line-clamp-3">{doc.purpose}</p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Objective</span>
                    <p className="text-sm text-slate-700 mt-1 line-clamp-3">{doc.objective}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  {new Date(doc.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
