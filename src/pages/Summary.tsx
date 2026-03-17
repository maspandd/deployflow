import { useStore, type ProjectStatus } from '../store/useStore';
import { Download, CheckCircle2, CircleDashed } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface Props {
  projectId: string;
}

const statusColors: Record<ProjectStatus, string> = {
  'Draft': 'text-slate-500',
  'Pending Review': 'text-amber-500',
  'Approved': 'text-blue-500',
  'Rejected': 'text-red-500',
  'Completed': 'text-emerald-500',
};

export function Summary({ projectId }: Props) {
  const { projects, releaseDocs, checklistSteps, parameters, users } = useStore();
  
  const project = projects.find(p => p.id === projectId);
  if (!project) return null;

  // Filter nested data
  const projectDocs = releaseDocs.filter(d => d.projectId === projectId);
  const projectSteps = checklistSteps.filter(s => s.projectId === projectId);
  const projectParams = parameters.filter(p => p.projectId === projectId);

  // Identify Sign-off Actors
  const requestor = users.find(u => u.id === project.requestorId);
  const reviewer = users.find(u => u.id === project.reviewerId);
  const implementor = users.find(u => u.id === project.implementorId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Non-printable Header Controls */}
      <div className="flex justify-end print:hidden">
        <Button onClick={handlePrint} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-md">
          <Download className="w-4 h-4" />
          Export to PDF
        </Button>
      </div>

      {/* Printable Document Container */}
      <div id="printable-summary" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 print:shadow-none print:border-none print:p-0 space-y-12">
        
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Deployment Report</h1>
          <div className="flex items-center gap-4 text-sm font-medium">
            <span className="text-slate-500">Project:</span>
            <span className="text-slate-900">{project.title}</span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">Status:</span>
            <span className={statusColors[project.status]}>{project.status}</span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">Date:</span>
            <span className="text-slate-900">{new Date(project.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* 1. Release Documents */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">1. Release Information</h2>
          {projectDocs.length === 0 ? (
            <p className="text-slate-500 italic text-sm">No release documents defined.</p>
          ) : (
            <div className="space-y-6">
              {projectDocs.map(doc => (
                <div key={doc.id} className="bg-slate-50/50 p-6 rounded-xl border border-slate-100 print:border-slate-200">
                  <h3 className="font-bold text-slate-900 text-lg mb-4">{doc.phase}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Purpose</h4>
                      <p className="text-sm text-slate-700 leading-relaxed">{doc.purpose}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Objective</h4>
                      <p className="text-sm text-slate-700 leading-relaxed">{doc.objective}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Checklist Steps */}
        <section className="print:break-inside-avoid">
          <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">2. Execution Checklist</h2>
          {projectSteps.length === 0 ? (
            <p className="text-slate-500 italic text-sm">No checklist steps defined.</p>
          ) : (
            <div className="space-y-4 pl-4 border-l-2 border-slate-100">
              {projectSteps.map((step, idx) => (
                <div key={step.id} className="relative">
                  {/* Decorative timeline dot */}
                  <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-white border-2 border-slate-300 rounded-full print:-left-[19px] print:w-2.5 print:h-2.5 print:border-black" />
                  
                  <h3 className="font-bold text-slate-900 mb-2">{idx + 1}. {step.header}</h3>
                  <ul className="space-y-1.5 pl-5 list-none text-sm text-slate-600">
                    {(Array.isArray(step.details) ? step.details : []).map((detail, dIdx) => {
                      const completedArray = Array.isArray(step.completedSteps) ? step.completedSteps : [];
                      const isComplete = completedArray.includes(dIdx);
                      return (
                        <li key={dIdx} className="leading-relaxed flex items-start gap-2">
                          <span className="mt-0.5 flex-shrink-0">
                            {isComplete ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 print:text-black" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-slate-300 print:border-black mt-0.5"></div>
                            )}
                          </span>
                          <span className={isComplete ? 'text-slate-500 line-through print:no-underline' : ''}>
                            {detail}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Object & Parameters */}
        <section className="print:break-inside-avoid">
          <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">3. System Objects & Parameters</h2>
          {projectParams.length === 0 ? (
            <p className="text-slate-500 italic text-sm">No objects or parameters defined.</p>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                    <th className="p-3">Object Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Planned Details</th>
                    <th className="p-3">Actual Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {projectParams.map(param => (
                    <tr key={param.id} className="print:break-inside-avoid">
                      <td className="p-3 font-medium">
                        {param.name}
                        {param.description && <div className="text-xs text-slate-500 font-normal mt-0.5">{param.description}</div>}
                      </td>
                      <td className="p-3 text-sm">{param.type}</td>
                      <td className="p-3 text-sm">
                        {param.isNew ? (
                          <span className="text-emerald-600 font-semibold text-xs border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded print:border-none print:px-0">NEW</span>
                        ) : (
                          <span className="text-amber-600 font-semibold text-xs border border-amber-200 bg-amber-50 px-2 py-0.5 rounded print:border-none print:px-0">EXISTING</span>
                        )}
                      </td>
                      <td className="p-3 text-sm font-mono text-xs text-slate-500 space-y-1">
                        {param.path && <div><span className="text-slate-400 font-sans text-xs mr-1">Path:</span>{param.path}</div>}
                        {param.value && <div><span className="text-slate-400 font-sans text-xs mr-1">Val:</span>{param.value}</div>}
                        {!param.path && !param.value && <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-3 text-sm font-mono text-xs text-emerald-600 print:text-black space-y-1">
                        {param.actualPath && <div><span className="text-slate-400 font-sans text-xs mr-1">Path:</span>{param.actualPath}</div>}
                        {param.actualValue && <div><span className="text-slate-400 font-sans text-xs mr-1">Val:</span>{param.actualValue}</div>}
                        {!param.actualPath && !param.actualValue && <span className="text-slate-300">-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 4. Sign-offs */}
        <section className="print:break-inside-avoid pt-12 mt-12 border-t-2 border-slate-900">
          <h2 className="text-xl font-bold text-slate-900 mb-8 text-center uppercase tracking-widest">Official Sign-off</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Requestor Block */}
            <div className="border border-slate-200 rounded-xl p-6 text-center bg-slate-50 print:bg-white print:border-slate-300">
              <h3 className="font-semibold text-slate-900 mb-1">Requestor</h3>
              <p className="text-xs text-slate-500 mb-6">Initiated Deployment</p>
              
              <div className="flex flex-col items-center justify-center min-h-[60px]">
                {requestor ? (
                  <>
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <span className="font-bold text-slate-900">{requestor.name}</span>
                    <span className="text-xs font-mono text-slate-400 mt-1">{new Date(project.createdAt).toLocaleDateString()}</span>
                  </>
                ) : (
                  <>
                    <CircleDashed className="w-8 h-8 text-slate-300 mb-2 animate-pulse print:animate-none" />
                    <span className="text-sm text-slate-400 italic font-medium">Pending Output</span>
                  </>
                )}
              </div>
            </div>

            {/* Reviewer Block */}
            <div className="border border-slate-200 rounded-xl p-6 text-center bg-slate-50 print:bg-white print:border-slate-300">
              <h3 className="font-semibold text-slate-900 mb-1">Reviewer</h3>
              <p className="text-xs text-slate-500 mb-6">Technical Approval</p>
              
              <div className="flex flex-col items-center justify-center min-h-[60px]">
                {reviewer && project.status !== 'Draft' && project.status !== 'Pending Review' ? (
                  <>
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <span className="font-bold text-slate-900">{reviewer.name}</span>
                    <span className="text-xs font-mono text-slate-400 mt-1">{project.status === 'Approved' || project.status === 'Completed' ? 'Approved' : 'Rejected'}</span>
                  </>
                ) : (
                  <>
                    <CircleDashed className="w-8 h-8 text-slate-300 mb-2 animate-pulse print:animate-none" />
                    <span className="text-sm text-slate-400 italic font-medium">Pending Review</span>
                  </>
                )}
              </div>
            </div>

            {/* Implementor Block */}
            <div className="border border-slate-200 rounded-xl p-6 text-center bg-slate-50 print:bg-white print:border-slate-300">
              <h3 className="font-semibold text-slate-900 mb-1">Implementor</h3>
              <p className="text-xs text-slate-500 mb-6">Execution & Delivery</p>
              
              <div className="flex flex-col items-center justify-center min-h-[60px]">
                {implementor && project.status === 'Completed' ? (
                  <>
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <span className="font-bold text-slate-900">{implementor.name}</span>
                    <span className="text-xs font-mono text-slate-400 mt-1">Completed</span>
                  </>
                ) : (
                  <>
                    <CircleDashed className="w-8 h-8 text-slate-300 mb-2 animate-pulse print:animate-none" />
                    <span className="text-sm text-slate-400 italic font-medium">Pending Execution</span>
                  </>
                )}
              </div>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
