import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Plus, Trash2, ChevronUp, ChevronDown, CheckCircle2 } from 'lucide-react';

interface Props {
  projectId: string;
  canEdit: boolean;
}

export function Checklist({ projectId, canEdit }: Props) {
  const { checklistSteps, addChecklistStep, deleteChecklistStep, reorderChecklistSteps, toggleChecklistDetail, currentUser } = useStore();
  const [header, setHeader] = useState('');
  const [details, setDetails] = useState<string[]>(['']);

  // Filter steps by projectId
  const projectSteps = checklistSteps.filter(s => s.projectId === projectId);

  const handleAddDetailRow = () => setDetails([...details, '']);
  const handleRemoveDetailRow = (index: number) => {
    if (details.length > 1) {
      setDetails(details.filter((_, i) => i !== index));
    }
  };
  const handleDetailChange = (index: number, value: string) => {
    const newDetails = [...details];
    newDetails[index] = value;
    setDetails(newDetails);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!header || details.every(d => !d.trim())) return;
    
    addChecklistStep({
      projectId,
      header,
      details: details.filter(d => d.trim() !== '')
    });
    setHeader('');
    setDetails(['']);
  };

  // Up/down move operates conceptually on just the steps for this project.
  // We identify the step to move, swap it with the adjacent step *within the project array order*,
  // and then merge it back into global steps by reordering the global array.
  // Actually, wait, reorderChecklistSteps replaces the *entire* array.
  // A safer implementation just modifies the global array by finding the actual indexes of the project items.
  const moveStep = (projectIndex: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && projectIndex === 0) || 
      (direction === 'down' && projectIndex === projectSteps.length - 1)
    ) return;

    const swapProjectIndex = direction === 'up' ? projectIndex - 1 : projectIndex + 1;
    
    // Find absolute indexes in global state
    const globalSteps = [...checklistSteps];
    const indexA = globalSteps.findIndex(s => s.id === projectSteps[projectIndex].id);
    const indexB = globalSteps.findIndex(s => s.id === projectSteps[swapProjectIndex].id);

    // Swap
    [globalSteps[indexA], globalSteps[indexB]] = [globalSteps[indexB], globalSteps[indexA]];
    reorderChecklistSteps(globalSteps);
  };

  return (
    <div className="space-y-8">
      {canEdit && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New Step</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input 
              label="Step Header / Title" 
              placeholder="e.g. 1. Pre-deployment Database Backup" 
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              required
            />
            
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Detailed Instructions</label>
              {details.map((detail, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input 
                      placeholder={`e.g. Login to server and run pg_dump...`}
                      value={detail}
                      onChange={(e) => handleDetailChange(index, e.target.value)}
                    />
                  </div>
                  {details.length > 1 && (
                    <button 
                      type="button"
                      onClick={() => handleRemoveDetailRow(index)}
                      className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button 
                type="button"
                onClick={handleAddDetailRow}
                className="inline-flex flex-row items-center text-sm font-medium text-primary-600 hover:text-primary-700 py-2 pl-1"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add detail row
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button type="submit">Add to Checklist</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {projectSteps.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 border border-slate-200 border-dashed rounded-2xl">
            <p className="text-slate-500 text-sm">No steps added yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projectSteps.map((step, index) => (
              <div key={step.id} className="flex items-start gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm group hover:border-emerald-200 transition-all">
                
                {/* Order Controls */}
                {canEdit && (
                  <div className="flex flex-col items-center gap-1 opacity-20 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => moveStep(index, 'up')}
                      disabled={index === 0}
                      className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => moveStep(index, 'down')}
                      disabled={index === projectSteps.length - 1}
                      className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                       {/* In a real app we could let implementors check off individual boxes. Keeping it simple for demo. */}
                      <CheckCircle2 className={`w-5 h-5 ${currentUser?.role === 'Implementor' ? 'text-emerald-500 cursor-pointer hover:text-emerald-600' : 'text-slate-400'}`} />
                      {step.header}
                    </h3>
                    {canEdit && (
                      <button 
                        onClick={() => deleteChecklistStep(step.id)}
                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete step"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {(Array.isArray(step.details) ? step.details : []).map((detail, idx) => {
                      const completedArray = Array.isArray(step.completedSteps) ? step.completedSteps : [];
                      const isComplete = completedArray.includes(idx);
                      return (
                        <li key={idx} className="leading-relaxed flex items-start gap-2">
                          {currentUser?.role === 'Implementor' ? (
                            <button
                              onClick={() => toggleChecklistDetail(step.id, idx)}
                              className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                isComplete 
                                  ? 'bg-emerald-500 border-emerald-500 text-white' 
                                  : 'border-slate-300 bg-white hover:border-emerald-500'
                              }`}
                            >
                              {isComplete && <CheckCircle2 className="w-3 h-3" />}
                            </button>
                          ) : (
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
                          )}
                          <span className={isComplete ? 'text-slate-400 line-through' : ''}>{detail}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
