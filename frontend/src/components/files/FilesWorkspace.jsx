import React from 'react';
import { FileExplorer } from './FileExplorer';
import { FileTabs } from './FileTabs';
import { FileEditor } from './FileEditor';
import { IntegratedTerminal } from './IntegratedTerminal';

export function FilesWorkspace() {
  return (
    <div className="files-workspace" id="files-workspace-container">
      <FileExplorer />
      <div className="files-workspace__main">
        <FileTabs />
        <FileEditor />
        <IntegratedTerminal />
      </div>
    </div>
  );
}

