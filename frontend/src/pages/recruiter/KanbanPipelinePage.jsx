import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useJobApplications, useUpdateStage } from '../../hooks/useApplications';
import { useJob } from '../../hooks/useJobs';
import JobCardSkeleton from '../public/JobCardSkeleton';

const STAGES = ['applied', 'screening', 'interview', 'technical', 'offer', 'rejected', 'hired'];
const STAGE_COLORS = {
  applied: 'bg-gray-50 border-gray-200',
  screening: 'bg-blue-50 border-blue-200',
  interview: 'bg-purple-50 border-purple-200',
  technical: 'bg-orange-50 border-orange-200',
  offer: 'bg-green-50 border-green-200',
  rejected: 'bg-red-50 border-red-200',
  hired: 'bg-teal-50 border-teal-200'
};

function KanbanPipelinePage() {
  const { jobId } = useParams();
  const { data: job } = useJob(jobId);
  const { data, isLoading } = useJobApplications(jobId);
  const updateStageMutation = useUpdateStage();
  const [selectedApp, setSelectedApp] = useState(null);
  const [notes, setNotes] = useState('');

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const newStage = destination.droppableId;
    if (newStage === source.droppableId) return;

    try {
      await updateStageMutation.mutateAsync({
        id: draggableId,
        data: { stage: newStage }
      });
    } catch (err) {
      alert('Failed to update stage');
    }
  };

  const openSlideOver = (app) => {
    setSelectedApp(app);
    setNotes(app.recruiter_notes || '');
  };

  if (isLoading) return <div className="grid grid-cols-7 gap-4"><JobCardSkeleton /></div>;
  if (!data) return <div className="text-center py-20">No applications found</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Application Pipeline</h1>
          {job && (
            <p className="text-gray-600 mt-1">{job.title} at {job.company_name}</p>
          )}
        </div>
        <button
          onClick={() => window.location.href = '/recruiter/dashboard'}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Back to Dashboard
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4 overflow-x-auto pb-4">
          {STAGES.map(stage => (
            <div
              key={stage}
              className={`rounded-xl border ${STAGE_COLORS[stage]} p-4 min-w-[200px]`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 capitalize">{stage}</h3>
                <span className="text-xs bg-white px-2 py-1 rounded-full">
                  {data.grouped[stage]?.length || 0}
                </span>
              </div>

              <Droppable droppableId={stage}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="space-y-3 min-h-[200px]"
                  >
                    {data.grouped[stage]?.map((app, index) => (
                      <Draggable
                        key={app.id}
                        draggableId={app.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => openSlideOver(app)}
                            className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
                          >
                            <p className="font-medium text-sm text-gray-900">{app.candidate_name}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              Applied: {new Date(app.applied_at).toLocaleDateString()}
                            </p>
                            <a
                              href={app.resume_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs text-primary hover:text-secondary mt-2 inline-block"
                            >
                              View Resume
                            </a>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Slide-Over Panel */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Application Details</h2>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Candidate</p>
                <p className="font-medium text-gray-900">{selectedApp.candidate_name}</p>
                <p className="text-sm text-gray-600">{selectedApp.candidate_email}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Current Stage</p>
                <span className={`px-2 py-1 rounded-full text-xs ${STAGE_COLORS[selectedApp.stage]}`}>
                  {selectedApp.stage}
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-500">Resume</p>
                <a
                  href={selectedApp.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:text-secondary"
                >
                  Download Resume
                </a>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recruiter Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={async () => {
                    try {
                      await updateStageMutation.mutateAsync({
                        id: selectedApp.id,
                        data: { stage: selectedApp.stage, notes }
                      });
                    } catch (err) {
                      alert('Failed to save notes');
                    }
                  }}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="Add notes about this candidate..."
                />
              </div>

              {/* Stage Change History */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Stage History</p>
                <p className="text-sm text-gray-500">History loading not implemented yet.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KanbanPipelinePage;
