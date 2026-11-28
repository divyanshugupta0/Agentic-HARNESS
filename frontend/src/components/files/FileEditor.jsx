import React, { useEffect, useRef } from 'react';
import { Save, Check, FileCode2 } from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { Button } from '../common/Button';

export function FileEditor() {
  const { activeFile, updateFileContent, saveActiveFile } = useWorkspace();
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveActiveFile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveActiveFile]);

  if (!activeFile) {
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}
      >
        <div className="empty-state-box" style={{ maxWidth: '420px', width: '100%' }}>
          <div className="empty-state-box__icon">
            <FileCode2 size={20} />
          </div>
          <div className="empty-state-box__title">No file selected</div>
          <p className="empty-state-box__desc">
            Choose a file from the Workspace explorer or create a new artifact to inspect and edit code.
          </p>
        </div>
      </div>
    );
  }

  const lines = (activeFile.content || '').split('\n');
  const lineCount = lines.length;

  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  return (
    <div className="files-workspace__editor" id="files-editor">
      {/* Editor Toolbar */}
      <div className="files-workspace__editor-toolbar">
        <div className="files-workspace__editor-info">
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
            {activeFile.path}
          </span>
          {activeFile.isDirty && (
            <span style={{ color: 'var(--accent-amber)', fontSize: '11px' }}>
              • Unsaved changes
            </span>
          )}
          <span>{lineCount} lines</span>
          <span>{activeFile.content?.length || 0} characters</span>
        </div>

        <Button
          variant={activeFile.isDirty ? 'primary' : 'secondary'}
          size="sm"
          icon={activeFile.isDirty ? Save : Check}
          onClick={saveActiveFile}
          id="files-save-button"
        >
          {activeFile.isDirty ? 'Save File' : 'Saved'}
        </Button>
      </div>

      {/* Editor Main Pane */}
      <div className="files-workspace__editor-pane">
        <div className="files-workspace__line-numbers" ref={lineNumbersRef}>
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          className="files-workspace__textarea"
          value={activeFile.content || ''}
          onChange={(e) => updateFileContent(e.target.value)}
          onScroll={handleScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
        />
      </div>
    </div>
  );
}
