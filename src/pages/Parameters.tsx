import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Database, Trash2 } from 'lucide-react';

interface Props {
  projectId: string;
  canEdit: boolean;
}

export function Parameters({ projectId, canEdit }: Props) {
  const { parameters, addParameter, deleteParameter, updateParameter, currentUser } = useStore();
  
  // Filter by project
  const projectParams = parameters.filter(p => p.projectId === projectId);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Table');
  const [path, setPath] = useState('');
  const [value, setValue] = useState('');
  const [isNew, setIsNew] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !type) return;
    
    addParameter({ projectId, name, description, type, path, value, isNew });
    
    setName('');
    setDescription('');
    setType('Table');
    setPath('');
    setValue('');
    setIsNew(true);
  };

  return (
    <div className="space-y-8">
      {canEdit && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-slate-400" />
            Add New Object
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Object Name" 
                placeholder="e.g. users_table" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              
              <div className="w-full">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                <select
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="Table">Table</option>
                  <option value="View">View</option>
                  <option value="Stored Procedure">Stored Procedure</option>
                  <option value="Function">Function</option>
                  <option value="Script">Script</option>
                  <option value="Configuration">Configuration</option>
                </select>
              </div>

              <Input 
                label="Path / Folder" 
                placeholder="e.g. /db/migrations/v1" 
                value={path}
                onChange={(e) => setPath(e.target.value)}
              />

              <Input 
                label="Value / Parameter" 
                placeholder="e.g. MAX_CONNECTIONS=100" 
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            
            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-slate-400 min-h-[80px]"
                placeholder="Briefly describe this object..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded border-slate-300 focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-slate-700">This is a New Object</span>
              </label>
              <div className="flex-1" />
              <Button type="submit">Add Object</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {projectParams.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 border border-slate-200 border-dashed rounded-2xl">
            <p className="text-slate-500 text-sm">No objects added yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Type</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Planned Details</th>
                    {currentUser?.role === 'Implementor' && <th className="p-4 font-semibold">Actual Details</th>}
                    {canEdit && <th className="p-4 font-semibold text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projectParams.map((param) => (
                    <tr key={param.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="p-4">
                        <div className="font-medium text-slate-900">{param.name}</div>
                        {param.description && <div className="text-xs text-slate-500 mt-1 line-clamp-1">{param.description}</div>}
                      </td>
                      <td className="p-4 text-sm text-slate-600">
                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                          {param.type}
                        </span>
                      </td>
                      <td className="p-4 text-sm">
                        {param.isNew ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                            NEW
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                            EXISTING
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-slate-500 font-mono text-xs space-y-1">
                        {param.path && <div><span className="text-slate-400 font-sans text-xs mr-2">Path:</span>{param.path}</div>}
                        {param.value && <div><span className="text-slate-400 font-sans text-xs mr-2">Val:</span>{param.value}</div>}
                        {!param.path && !param.value && <span className="text-slate-300">-</span>}
                      </td>
                      
                      {currentUser?.role === 'Implementor' && (
                        <td className="p-4 text-sm text-slate-500 space-y-2">
                          <input 
                            className="w-full text-xs font-mono px-2 py-1 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            placeholder="Actual Path..."
                            value={param.actualPath || ''}
                            onChange={(e) => updateParameter(param.id, { actualPath: e.target.value })}
                          />
                          <input 
                            className="w-full text-xs font-mono px-2 py-1 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            placeholder="Actual Value..."
                            value={param.actualValue || ''}
                            onChange={(e) => updateParameter(param.id, { actualValue: e.target.value })}
                          />
                        </td>
                      )}
                      
                      {canEdit && (
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => deleteParameter(param.id)}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete object"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
