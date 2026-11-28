import React from 'react';
import { Bot, Search, Globe, FileCode, Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
<<<<<<< HEAD
import { AVAILABLE_MODELS, MODEL_UNAVAILABLE } from '../../constants/models';
=======
import { getAvailableModels } from '../../constants/models';
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e

const STARTER_SUGGESTIONS = [
  {
    icon: Search,
    category: 'Architecture',
    title: 'Research a topic',
    desc: 'Synthesize insights on autonomous agents, tool sandboxing, and local LLMs.',
    prompt: 'Research the best architectural patterns for local desktop AI agent tool sandboxing and synthesize findings.'
  },
  {
    icon: Globe,
    category: 'Engineering',
    title: 'Build a website',
    desc: 'Create a responsive web application layout with clean modular components.',
    prompt: 'Generate a modern, responsive single-page web app with navigation tabs and state persistence.'
  },
  {
    icon: FileCode,
    category: 'Codebase Audit',
    title: 'Analyze a collection of files',
    desc: 'Inspect codebase structure, detect anomalies, and verify file permissions.',
    prompt: 'Analyze repository architecture and suggest optimization paths for Agentic Harness.'
  },
  {
    icon: Cpu,
    category: 'Automation',
    title: 'Create an automation workflow',
    desc: 'Automate repetitive desktop tasks, file parsing, and periodic testing.',
    prompt: 'Design an automated multi-step agent workflow that verifies unit tests and compiles production builds.'
  }
];

export function ChatWelcome({ onSelectSuggestion }) {
  const { selectedModel, activeTools } = useChat();
  const availableModels = getAvailableModels();
  const activeModelObj =
<<<<<<< HEAD
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0] || MODEL_UNAVAILABLE;
=======
    availableModels.find((m) => m.id === selectedModel) ||
    availableModels[0] || { name: 'No Model Configured' };
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e

  return (
    <div className="chat-welcome" id="chat-welcome-screen">
      <div className="chat-welcome__header">
        <div className="chat-welcome__icon-badge">
          <Bot size={30} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="mono-chip">
            <Sparkles size={11} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
            {activeModelObj.name}
          </span>
          <span className="mono-chip">
            <ShieldCheck size={11} style={{ color: 'var(--accent-emerald)' }} />
            {activeTools.length} tools armed
          </span>
        </div>
        <h1 className="chat-welcome__title">Agent Workspace</h1>
        <p className="chat-welcome__subtitle">
          Local-first autonomous runtime for reasoning, code analysis, and sandboxed tool execution.
          Describe your mission below or start from a template.
        </p>
      </div>

      <div className="chat-welcome__grid">
        {STARTER_SUGGESTIONS.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={index}
              type="button"
              className="chat-welcome__card"
              onClick={() => onSelectSuggestion(item.prompt)}
            >
              <div className="chat-welcome__card-header" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <Icon size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                  <span>{item.title}</span>
                </span>
                <span className="mono-chip">{item.category}</span>
              </div>
              <p className="chat-welcome__card-desc">{item.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
