import React, { useState } from 'react';
import { Plus, Trash2, Clock, FolderOpen, Search } from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { getFileIcon } from '../../utils/fileIcons';
import { formatClockTime } from '../../utils/formatDate';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function FileExplorer() {
  const {
    files,
    projectRoot,
    activeFile,
    openFile,
    createFile,
    deleteFile,
    recentlyModified,
    openProjectFolder
  } = useWorkspace();
  const [isNewFileModalOpen, setIsNewFileModalOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [fileFilter, setFileFilter] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (newFileName.trim()) {
      createFile(newFileName.trim());
      setNewFileName('');
      setIsNewFileModalOpen(false);
    }
  };

  return (
    <div className="files-workspace__sidebar" id="files-explorer">
      <div className="files-workspace__sidebar-header">
        <span className="files-workspace__sidebar-title" title={projectRoot?.path || 'Workspace Files'}>
          {projectRoot ? projectRoot.name : 'Workspace Files'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            className="btn-icon"
            onClick={() => openProjectFolder()}
            title="Open Entire Project / Folder"
            id="files-open-project-btn"
          >
            <FolderOpen size={15} />
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setIsNewFileModalOpen(true)}
            title="Create New File"
            id="files-create-button"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Quick File Filter */}
      <div style={{ padding: '8px 10px 4px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 8px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <Search size={12} color="var(--text-muted)" />
          <input
            type="text"
            value={fileFilter}
            onChange={(e) => setFileFilter(e.target.value)}
            placeholder="Filter project files..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '12px',
              color: 'var(--text-primary)'
            }}
          />
        </div>
      </div>

      {/* File Tree */}
      <div className="files-workspace__tree">
        {files.length === 0 ? (
          <div className="empty-state-box" style={{ padding: '24px 12px', marginTop: '8px' }}>
            <div className="empty-state-box__title" style={{ fontSize: '13px' }}>No workspace files</div>
            <p className="empty-state-box__desc" style={{ fontSize: '11.5px' }}>
              Create a file using the + button above.
            </p>
          </div>
<<<<<<< HEAD
        ) : (() => {
          const filteredFiles = files.filter((file) =>
            !fileFilter.trim() || file.name.toLowerCase().includes(fileFilter.trim().toLowerCase())
          );
          if (filteredFiles.length === 0) {
            return (
              <div className="empty-state-box" style={{ padding: '24px 12px', marginTop: '8px' }}>
                <div className="empty-state-box__title" style={{ fontSize: '13px' }}>No matching files</div>
              </div>
            );
          }
          return filteredFiles.map((file) => {
            const isActive = activeFile?.id === file.id;
            return (
              <div
                key={file.id}
                className={`files-workspace__tree-item ${isActive ? 'files-workspace__tree-item--active' : ''}`}
                onClick={() => openFile(file.id)}
              >
                {getFileIcon(file.type)}
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.name}
                </span>
                {file.isDirty && <span className="files-workspace__dirty-badge" title="Unsaved changes" />}
                <button
                  type="button"
                  className="btn-icon"
                  style={{ width: '22px', height: '22px' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFile(file.id);
                  }}
                  title="Delete File"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          });
        })()}
=======
        ) : (
          files
            .filter((f) => !fileFilter.trim() || f.name.toLowerCase().includes(fileFilter.trim().toLowerCase()))
            .map((file) => {
              const isActive = activeFile?.id === file.id;
              return (
                <div
                  key={file.id}
                  className={`files-workspace__tree-item ${isActive ? 'files-workspace__tree-item--active' : ''}`}
                  onClick={() => openFile(file.id)}
                >
                  {getFileIcon(file.type)}
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {file.name}
                  </span>
                  {file.isDirty && <span className="files-workspace__dirty-badge" title="Unsaved changes" />}
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '22px', height: '22px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteFile(file.id);
                    }}
                    title="Delete File"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })
        )}
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
      </div>

      {/* Recently Modified Files */}
      <div className="files-workspace__recent">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={12} color="var(--text-muted)" />
          <span className="files-workspace__recent-title">Recently Modified</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
          {recentlyModified.map((file) => (
            <div
              key={file.id}
              onClick={() => openFile(file.id)}
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '3px 6px',
                borderRadius: 'var(--radius-xs)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {file.name}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                {formatClockTime(file.updatedAt)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* New File Modal */}
      <Modal
        isOpen={isNewFileModalOpen}
        onClose={() => setIsNewFileModalOpen(false)}
        title="Create New Workspace File"
        id="files-create-modal"
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="auth-form__group">
            <label className="auth-form__label">File Name & Extension</label>
            <div className="auth-form__input-wrapper">
              <input
                type="text"
                className="auth-form__input"
                placeholder="e.g. agent-runner.js, notes.md, schema.json"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button variant="ghost" onClick={() => setIsNewFileModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={!newFileName.trim()}>
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
