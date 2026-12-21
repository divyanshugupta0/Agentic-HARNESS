import React, { useEffect, useState } from 'react';
import { GitBranch } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { liveSubAgentStore, WORKFLOW_NODES } from '../../services/multiAgentService';
import { ConceptMapGraph } from './ConceptMapGraph';
import { StatusBadge } from '../common/StatusBadge';

export function OrchestrationView() {
  const { agentStatus } = useChat();
  const [selectedConceptNodeId, setSelectedConceptNodeId] = useState('coordinator');
  const [liveSnapshot, setLiveSnapshot] = useState(() => liveSubAgentStore.getSnapshot());

  useEffect(() => {
    return liveSubAgentStore.subscribe((snap) => {
      setLiveSnapshot(snap);
    });
  }, []);

  const hasLiveNodes = liveSnapshot.nodes.length > 0;
  const activeConceptNodes = hasLiveNodes ? liveSnapshot.nodes : WORKFLOW_NODES;
  const selectedConceptNode =
    activeConceptNodes.find((n) => n.id === selectedConceptNodeId) || activeConceptNodes[0] || WORKFLOW_NODES[0];
  const selectedConceptState = hasLiveNodes
    ? { status: selectedConceptNode.status || 'idle', output: selectedConceptNode.output || '' }
    : { status: 'idle', output: '' };
  const planTasks = liveSnapshot.planTasks || [];
  const activePlanTaskCount = planTasks.filter((task) =>
    ['pending', 'queued', 'running'].includes(task.status)
  ).length;

  return (
    <div className="orchestration" id="orchestration-view">
      <div className="platform-container">
        <section className="surface-panel">
          <div className="surface-panel__header">
            <div className="surface-panel__title-wrap">
              <GitBranch size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
              <div>
                <h2 className="surface-panel__title">Live Task &amp; Sub-Agent Orchestration</h2>
                <p className="surface-panel__subtitle">
                  {hasLiveNodes
                    ? `Active Mission: ${liveSnapshot.taskTitle}`
                    : planTasks.length > 0
                      ? 'Main-agent actions and their completion state'
                      : 'Waiting for the main LLM to deploy sub-agents in real time'}
                </p>
              </div>
            </div>
            <StatusBadge status={liveSnapshot.isRunning ? 'running' : agentStatus} />
          </div>

          <div className="surface-panel__body">
            {planTasks.length > 0 && (
              <section className="task-plan" aria-label="Task execution plan" aria-live="polite">
                <div className="task-plan__header">
                  <h3>Task execution plan</h3>
                  <span>{activePlanTaskCount} active · {planTasks.length} total</span>
                </div>
                <ol className="task-plan__list">
                  {planTasks.map((task) => (
                    <li className="task-plan__item" key={task.id}>
                      <div className="task-plan__description">
                        <strong title={task.title}>{task.title}</strong>
                        <span>{task.detail}</span>
                      </div>
                      <StatusBadge status={task.status} />
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <ConceptMapGraph
              dynamicNodes={hasLiveNodes ? liveSnapshot.nodes : []}
              dynamicEdges={hasLiveNodes ? liveSnapshot.edges : []}
              selectedNodeId={selectedConceptNode.id}
              onSelectNode={setSelectedConceptNodeId}
            />

            <div
              style={{
                marginTop: '14px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                    {selectedConceptNode.title}
                  </strong>
                  <span className="mono-chip">{selectedConceptNode.role}</span>
                </div>
                <StatusBadge status={selectedConceptState.status} />
              </div>
              <pre
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  lineHeight: 1.5,
                  color: 'var(--text-secondary)',
                  maxHeight: '180px',
                  overflowY: 'auto'
                }}
              >
                {selectedConceptState.output || selectedConceptNode.summary}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
