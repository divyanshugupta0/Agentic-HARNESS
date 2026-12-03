import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Square,
  Terminal as TerminalIcon,
  Trash2,
  X
} from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { api } from '../../services/api';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL
    ? import.meta.env.VITE_API_URL
    : 'http://localhost:3001';

export function IntegratedTerminal() {
  const { projectRoot } = useWorkspace();
  const [isOpen, setIsOpen] = useState(true);
  const [height, setHeight] = useState(230);
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [shellChoice, setShellChoice] = useState('powershell');
  const [inputValue, setInputValue] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const outputRef = useRef(null);
  const inputRef = useRef(null);
  const sseRefs = useRef(new Map());
  const resizingRef = useRef(null);

  const appendOutput = (sessionId, chunk, stream = 'stdout') => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const nextChunks = [...s.chunks, { stream, text: chunk }].slice(-400);
        return { ...s, chunks: nextChunks };
      })
    );
  };

  const spawnSession = async (shell = shellChoice) => {
    const cwd = projectRoot?.path || '';
    let res = null;
    let useHttpSse = !api.isElectron;

    try {
      res = await api.send('terminal:create', {
        cwd: cwd || undefined,
        shell
      });
    } catch (_) {
      res = null;
    }

    // If Electron IPC handler isn't registered yet (before restart), try backend HTTP/SSE
    if ((!res?.success || !res.id) && api.isElectron) {
      try {
        const httpRes = await fetch(`${API_BASE_URL}/api/terminal/create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cwd: cwd || undefined, shell })
        });
        if (httpRes.ok) {
          res = await httpRes.json();
          useHttpSse = true;
        }
      } catch (_) {}
    }

    // Final fallback: attach a shellTool-backed session so commands still work immediately even before app restart
    if (!res?.success || !res.id) {
      const fallbackId = `shelltool-${Date.now().toString(36)}`;
      const fallbackSession = {
        id: fallbackId,
        shell,
        cwd,
        mode: 'shellTool',
        chunks: [
          {
            stream: 'system',
            text: `[${shell}] ${cwd || 'workspace'} (restart app for live streaming; running via shellTool)\n`
          }
        ],
        exited: false
      };
      setSessions((prev) => [...prev, fallbackSession]);
      setActiveId(fallbackId);
      setIsOpen(true);
      setTimeout(() => inputRef.current?.focus(), 30);
      return;
    }

    const newSession = {
      id: res.id,
      shell: res.shell || shell,
      cwd: res.cwd || cwd,
      mode: useHttpSse ? 'sse' : 'ipc',
      chunks: [{ stream: 'system', text: `[${res.shell || shell}] ${res.cwd || ''}\n` }],
      exited: false
    };

    setSessions((prev) => [...prev, newSession]);
    setActiveId(res.id);
    setIsOpen(true);

    if (useHttpSse && typeof EventSource !== 'undefined') {
      const es = new EventSource(`${API_BASE_URL}/api/terminal/stream/${res.id}`);
      es.onmessage = (ev) => {
        try {
          const payload = JSON.parse(ev.data);
          if (payload?.data) appendOutput(res.id, payload.data, payload.stream || 'stdout');
        } catch (_) {}
      };
      sseRefs.current.set(res.id, es);
    }

    setTimeout(() => inputRef.current?.focus(), 30);
  };

  // Listen to Electron IPC streamed terminal data & exit events
  useEffect(() => {
    const unsubData = api.on('terminal:data', (payload) => {
      if (payload?.id && payload?.data) {
        appendOutput(payload.id, payload.data, payload.stream || 'stdout');
      }
    });
    const unsubExit = api.on('terminal:exit', (payload) => {
      if (!payload?.id) return;
      setSessions((prev) =>
        prev.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                exited: true,
                chunks: [
                  ...s.chunks,
                  { stream: 'system', text: `\n[Process exited with code ${payload.exitCode ?? 0}]\n` }
                ]
              }
            : s
        )
      );
    });

    return () => {
      if (typeof unsubData === 'function') unsubData();
      if (typeof unsubExit === 'function') unsubExit();
    };
  }, []);

  // Also mirror AI shellTool commands into the active terminal view
  useEffect(() => {
    const onAgentLog = (event) => {
      const d = event?.detail;
      if (!d?.cmd) return;
      setSessions((prev) => {
        if (prev.length === 0) return prev;
        const targetId = activeId || prev[0].id;
        return prev.map((s) =>
          s.id === targetId
            ? {
                ...s,
                chunks: [
                  ...s.chunks,
                  { stream: 'system', text: `\n$ ${d.cmd}\n` },
                  ...(d.stdout ? [{ stream: 'stdout', text: `${d.stdout}\n` }] : []),
                  ...(d.stderr ? [{ stream: 'stderr', text: `${d.stderr}\n` }] : [])
                ].slice(-400)
              }
            : s
        );
      });
    };
    window.addEventListener('workspace:terminal-log', onAgentLog);
    return () => window.removeEventListener('workspace:terminal-log', onAgentLog);
  }, [activeId]);

  // Auto-spawn first terminal when opened and empty
  useEffect(() => {
    if (isOpen && sessions.length === 0) {
      spawnSession(shellChoice);
    }
  }, [isOpen]);

  // Cleanup SSE streams on unmount
  useEffect(() => {
    return () => {
      sseRefs.current.forEach((es) => es.close());
      sseRefs.current.clear();
    };
  }, []);

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0] || null;

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [activeSession?.chunks?.length, isOpen]);

  // Drag-to-resize like VS Code
  useEffect(() => {
    const onMouseMove = (e) => {
      if (!resizingRef.current) return;
      const delta = resizingRef.current.startY - e.clientY;
      const next = Math.max(120, Math.min(520, resizingRef.current.startH + delta));
      setHeight(next);
    };
    const onMouseUp = () => {
      resizingRef.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const sendLine = async () => {
    if (!activeSession || activeSession.exited) return;
    const raw = inputValue;
    setInputValue('');
    if (raw.trim() === 'clear' || raw.trim() === 'cls') {
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSession.id ? { ...s, chunks: [] } : s))
      );
      return;
    }
    if (raw.trim()) {
      setCmdHistory((prev) => [raw, ...prev.slice(0, 49)]);
      setHistoryIdx(-1);
    }

    if (activeSession.mode === 'shellTool') {
      appendOutput(activeSession.id, `> ${raw}\n`, 'system');
      if (!raw.trim()) return;
      try {
        const res = await api.send('tool:execute', {
          tool: 'shellTool',
          action: 'runCommand',
          params: [{ cmd: raw, cwd: activeSession.cwd || projectRoot?.path || undefined }]
        });
        const r = res?.result || {};
        if (r.stdout) appendOutput(activeSession.id, `${r.stdout}\n`, 'stdout');
        if (r.stderr) appendOutput(activeSession.id, `${r.stderr}\n`, 'stderr');
        if (!res?.success && res?.error) appendOutput(activeSession.id, `${res.error}\n`, 'stderr');
      } catch (err) {
        appendOutput(activeSession.id, `${err?.message || 'Command failed'}\n`, 'stderr');
      }
      return;
    }

    if (activeSession.mode === 'sse') {
      await fetch(`${API_BASE_URL}/api/terminal/write`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeSession.id, data: `${raw}\r\n` })
      }).catch(() => {});
      return;
    }

    await api.send('terminal:write', { id: activeSession.id, data: `${raw}\r\n` }).catch(() => {});
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      await sendLine();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      e.preventDefault();
      if (activeSession) {
        appendOutput(activeSession.id, '^C\n', 'system');
        await api.send('terminal:interrupt', { id: activeSession.id });
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      if (activeSession) {
        setSessions((prev) =>
          prev.map((s) => (s.id === activeSession.id ? { ...s, chunks: [] } : s))
        );
      }
    } else if (e.key === 'ArrowUp') {
      if (cmdHistory.length === 0) return;
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(nextIdx);
      setInputValue(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInputValue('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInputValue(cmdHistory[nextIdx]);
      }
    }
  };

  const closeSession = async (id) => {
    const es = sseRefs.current.get(id);
    if (es) {
      es.close();
      sseRefs.current.delete(id);
    }
    await api.send('terminal:kill', { id }).catch(() => {});
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeId === id) {
        setActiveId(remaining[0]?.id || null);
      }
      return remaining;
    });
  };

  return (
    <div
      className={`integrated-terminal ${isOpen ? 'integrated-terminal--open' : ''}`}
      style={isOpen ? { height: `${height}px` } : undefined}
      id="integrated-terminal"
    >
      {isOpen && (
        <div
          className="integrated-terminal__resizer"
          onMouseDown={(e) => {
            resizingRef.current = { startY: e.clientY, startH: height };
          }}
          title="Drag to resize terminal"
        />
      )}

      <div className="integrated-terminal__header" onClick={() => setIsOpen((prev) => !prev)}>
        <div className="integrated-terminal__title">
          <TerminalIcon size={13} />
          <span>TERMINAL</span>

          <div className="integrated-terminal__tabs" onClick={(e) => e.stopPropagation()}>
            {sessions.map((s, idx) => (
              <div
                key={s.id}
                className={`integrated-terminal__tab ${
                  activeSession?.id === s.id ? 'integrated-terminal__tab--active' : ''
                }`}
                onClick={() => {
                  setActiveId(s.id);
                  setIsOpen(true);
                }}
              >
                <span>
                  {s.shell} ({idx + 1})
                </span>
                <button
                  type="button"
                  className="integrated-terminal__tab-close"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeSession(s.id);
                  }}
                  title="Kill terminal"
                  aria-label="Kill terminal"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="integrated-terminal__actions" onClick={(e) => e.stopPropagation()}>
          <select
            className="integrated-terminal__shell-select"
            value={shellChoice}
            onChange={(e) => setShellChoice(e.target.value)}
            title="Default shell"
          >
            <option value="powershell">PowerShell</option>
            <option value="cmd">Command Prompt</option>
          </select>

          <button
            type="button"
            className="btn-icon"
            onClick={() => spawnSession(shellChoice)}
            title="New Terminal"
            aria-label="New Terminal"
          >
            <Plus size={13} />
          </button>

          {activeSession && (
            <button
              type="button"
              className="btn-icon"
              onClick={() => api.send('terminal:interrupt', { id: activeSession.id })}
              title="Send Ctrl+C interrupt"
              aria-label="Send Ctrl+C interrupt"
            >
              <Square size={11} />
            </button>
          )}

          {activeSession && (
            <button
              type="button"
              className="btn-icon"
              onClick={() =>
                setSessions((prev) =>
                  prev.map((s) => (s.id === activeSession.id ? { ...s, chunks: [] } : s))
                )
              }
              title="Clear terminal"
              aria-label="Clear terminal"
            >
              <Trash2 size={12} />
            </button>
          )}

          <button
            type="button"
            className="btn-icon"
            onClick={() => setIsOpen((prev) => !prev)}
            title={isOpen ? 'Collapse terminal' : 'Expand terminal'}
            aria-label={isOpen ? 'Collapse terminal' : 'Expand terminal'}
          >
            {isOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <>
          <div
            ref={outputRef}
            className="integrated-terminal__output"
            onClick={() => inputRef.current?.focus()}
          >
            {!activeSession ? (
              <div className="integrated-terminal__empty">
                Click + to start a system terminal session.
              </div>
            ) : (
              <pre className="integrated-terminal__stream">
                {activeSession.chunks.map((c, idx) => (
                  <span
                    key={idx}
                    className={
                      c.stream === 'stderr'
                        ? 'integrated-terminal__stderr'
                        : c.stream === 'system'
                        ? 'integrated-terminal__sys'
                        : 'integrated-terminal__stdout'
                    }
                  >
                    {c.text}
                  </span>
                ))}
              </pre>
            )}
          </div>

          {activeSession && (
            <div className="integrated-terminal__input-row">
              <span className="integrated-terminal__prompt">
                {activeSession.shell === 'cmd' ? '>' : 'PS>'}
              </span>
              <input
                ref={inputRef}
                type="text"
                className="integrated-terminal__input"
                placeholder={
                  activeSession.exited
                    ? 'Session exited — click + for a new terminal'
                    : 'Type command and press Enter (Ctrl+C to interrupt, Ctrl+L to clear)...'
                }
                value={inputValue}
                disabled={activeSession.exited}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
