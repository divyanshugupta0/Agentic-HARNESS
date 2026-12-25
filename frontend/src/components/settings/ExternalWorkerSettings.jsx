import React, { useEffect, useMemo, useState } from 'react';
import { Users, X } from 'lucide-react';
import { providerService } from '../../services/providerService';
import { externalWorkerService } from '../../services/externalWorkerService';
import { Button } from '../common/Button';

const fieldStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-default)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  fontSize: '13px'
};

export function ExternalWorkerSettings({ onNavigateToProviders }) {
  const [providers, setProviders] = useState(() => providerService.getConfiguredProviders());
  const [assignment, setAssignment] = useState(() => externalWorkerService.getAssignment());
  const [providerId, setProviderId] = useState(assignment?.providerId || '');
  const [modelId, setModelId] = useState(assignment?.modelId || '');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const primaryProviderId = providerService.getActiveTarget()?.provider?.id || '';

  useEffect(() => providerService.subscribe(() => setProviders(providerService.getConfiguredProviders())), []);

  const eligibleProviders = useMemo(
    () => providers.filter((provider) => provider.id !== primaryProviderId && provider.status !== 'error' && (provider.models || []).length > 0),
    [providers, primaryProviderId]
  );
  const selectedProvider = eligibleProviders.find((provider) => provider.id === providerId) || null;
  const models = selectedProvider?.models || [];
  const activeAssignment = assignment && externalWorkerService.getTarget(primaryProviderId);

  const handleProviderChange = (nextProviderId) => {
    setProviderId(nextProviderId);
    const nextProvider = eligibleProviders.find((provider) => provider.id === nextProviderId);
    const assignedModel = nextProvider?.models?.find((model) => model.id === assignment?.modelId);
    setModelId(assignedModel?.id || nextProvider?.models?.[0]?.id || '');
    setMessage('');
  };

  const handleSave = () => {
    try {
      const saved = externalWorkerService.saveAssignment(providerId, modelId);
      setAssignment(saved);
      setMessage('External worker assigned. The tool is now available to the model when it uses a different provider.');
      setIsError(false);
    } catch (error) {
      setMessage(error.message || 'Unable to save external worker assignment.');
      setIsError(true);
    }
  };

  const handleClear = () => {
    externalWorkerService.clearAssignment();
    setAssignment(null);
    setProviderId('');
    setModelId('');
    setMessage('External worker assignment removed.');
    setIsError(false);
  };

  return (
    <div className="appearance-settings">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '18px' }}>
        <Users size={22} style={{ color: 'var(--accent-color, var(--accent-cyan))', marginTop: '3px' }} />
        <div>
          <h2 className="appearance-settings__title">External Worker</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Assign a second provider and model. The active model can delegate a subtask and receive the worker’s report.
          </p>
        </div>
      </div>

      <section className="appearance-settings__panel" aria-label="External worker assignment">
        <label style={{ display: 'block', marginBottom: '14px' }}>
          <span style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600 }}>Provider</span>
          <select value={providerId} onChange={(event) => handleProviderChange(event.target.value)} style={fieldStyle}>
            <option value="">Select a different provider</option>
            {eligibleProviders.map((provider) => (
              <option key={provider.id} value={provider.id}>{provider.name}</option>
            ))}
          </select>
        </label>

        <label style={{ display: 'block', marginBottom: '16px' }}>
          <span style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600 }}>Model</span>
          <select value={modelId} onChange={(event) => setModelId(event.target.value)} style={fieldStyle} disabled={!models.length}>
            <option value="">Select a model</option>
            {models.map((model) => (
              <option key={model.id} value={model.id}>{model.name || model.id} ({model.id})</option>
            ))}
          </select>
        </label>

        {activeAssignment && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: '0 0 14px' }}>
            Assigned: {activeAssignment.provider.name} · {activeAssignment.model.name || activeAssignment.model.id}
          </p>
        )}

        {message && (
          <p role="status" style={{ color: isError ? 'var(--color-danger, #ef4444)' : 'var(--text-secondary)', fontSize: '12px' }}>{message}</p>
        )}

        {!eligibleProviders.length && (
          <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            Connect another provider with at least one model. The currently active provider cannot also be the external worker.
          </p>
        )}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={!providerId || !modelId}>Save assignment</Button>
          {assignment && <Button variant="secondary" size="sm" icon={X} onClick={handleClear}>Remove assignment</Button>}
          {!providers.length && onNavigateToProviders && <Button variant="secondary" size="sm" onClick={onNavigateToProviders}>Configure provider</Button>}
        </div>
      </section>
    </div>
  );
}
