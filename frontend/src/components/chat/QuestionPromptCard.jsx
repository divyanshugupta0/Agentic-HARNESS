import React, { useEffect, useState } from 'react';
import { Check, HelpCircle, Eye, EyeOff, Send, X } from 'lucide-react';
import { chatService } from '../../services/chatService';
import { formatDisplayValue } from '../../utils/displayFormatters.js';

function formatAnswerValue(q, val) {
  if (q?.type === 'password') {
    return val ? '••••••••' : '—';
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '—';
    return val
      .map((item) => q?.options?.find((o) => o.value === item)?.label || formatDisplayValue(item))
      .join(', ');
  }
  if (val === undefined || val === null || formatDisplayValue(val).trim() === '') {
    return '—';
  }
  const matched = q?.options?.find((o) => o.value === val);
  return matched ? matched.label : formatDisplayValue(val);
}

export function QuestionPromptCard({ questionRequest }) {
  const { id, title, questions = [], status } = questionRequest || {};
  const [currentIndex, setCurrentIndex] = useState(0);
  const [collectedAnswers, setCollectedAnswers] = useState({});
  const [answeredSteps, setAnsweredSteps] = useState([]);
  const [values, setValues] = useState({});
  const [otherInputs, setOtherInputs] = useState({});
  const [showSecrets, setShowSecrets] = useState({});

  useEffect(() => {
    setCurrentIndex(0);
    setCollectedAnswers({});
    setAnsweredSteps([]);
    setValues({});
    setOtherInputs({});
    setShowSecrets({});
  }, [id]);

  if (!questionRequest || status !== 'pending' || questions.length === 0) return null;

  const isSingleQuestion = questions.length === 1;
  const activeQuestion = questions[Math.min(currentIndex, questions.length - 1)];

  const resolveStepValue = (q, srcValues) => {
    let val = srcValues[q.id];
    if (q.type === 'multi_choice') {
      const list = Array.isArray(val) ? [...val] : [];
      if (list.includes('__other__') && otherInputs[q.id]?.trim()) {
        const idx = list.indexOf('__other__');
        list[idx] = otherInputs[q.id].trim();
      }
      val = list.filter((v) => v !== '__other__');
    } else if (val === '__other__') {
      val = otherInputs[q.id]?.trim() || '';
    }
    return val ?? '';
  };

  const submitCurrentStep = (overrideValues = null) => {
    if (!activeQuestion) return;
    const src = overrideValues || values;
    const stepVal = resolveStepValue(activeQuestion, src);
    const nextCollected = { ...collectedAnswers, [activeQuestion.id]: stepVal };

    setValues({});
    setOtherInputs({});
    setShowSecrets({});

    if (currentIndex + 1 < questions.length) {
      setCollectedAnswers(nextCollected);
      setAnsweredSteps((prev) => [
        ...prev,
        {
          question: activeQuestion.question,
          answer: formatAnswerValue(activeQuestion, stepVal)
        }
      ]);
      setCurrentIndex(currentIndex + 1);
      return;
    }

    chatService.submitQuestionResponse(id, {
      cancelled: false,
      answers: isSingleQuestion ? stepVal : nextCollected
    });
  };

  const handleCancel = () => {
    setValues({});
    setOtherInputs({});
    setShowSecrets({});
    chatService.submitQuestionResponse(id, { cancelled: true, answers: null });
  };

  const q = activeQuestion;
  const curVal = values[q.id];

  return (
    <div className="question-card-wrapper">
      {answeredSteps.length > 0 && (
        <div className="chat-message__qa-list">
          {answeredSteps.map((item, idx) => (
            <div key={idx} className="chat-message__qa-item">
              <div className="chat-message__qa-q">{item.question}</div>
              <div className="chat-message__qa-a">{item.answer}</div>
            </div>
          ))}
        </div>
      )}

      <div className="question-card">
        <div className="question-card__header">
          <span className="question-card__title">
            <HelpCircle size={15} style={{ color: 'var(--accent-color, var(--accent-blue))' }} />
            <span>{title || 'Input Required'}</span>
          </span>
          {questions.length > 1 && (
            <span className="mono-chip">
              {currentIndex + 1} / {questions.length}
            </span>
          )}
        </div>

        <div className="question-card__list">
          <div key={q.id || currentIndex} className="question-card__item">
            <div className="question-card__prompt">{q.question}</div>

            {q.type === 'single_choice' && (
              <div className="question-card__options">
                {q.options.map((opt) => {
                  const selected = curVal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`question-card__option ${selected ? 'question-card__option--selected' : ''}`}
                      onClick={() => {
                        const next = { [q.id]: opt.value };
                        setValues(next);
                        submitCurrentStep(next);
                      }}
                    >
                      <span className="question-card__option-label">{opt.label}</span>
                      {opt.description && (
                        <span className="question-card__option-desc">{opt.description}</span>
                      )}
                    </button>
                  );
                })}
                {q.allowOther && (
                  <div className="question-card__other-row">
                    <button
                      type="button"
                      className={`question-card__option ${curVal === '__other__' ? 'question-card__option--selected' : ''}`}
                      onClick={() => setValues({ [q.id]: '__other__' })}
                    >
                      <span className="question-card__option-label">Other...</span>
                    </button>
                    {curVal === '__other__' && (
                      <input
                        type="text"
                        className="question-card__input"
                        placeholder="Type custom answer..."
                        value={otherInputs[q.id] || ''}
                        onChange={(e) => setOtherInputs({ [q.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitCurrentStep();
                        }}
                        autoFocus
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {q.type === 'multi_choice' && (
              <div className="question-card__options">
                {q.options.map((opt) => {
                  const list = Array.isArray(curVal) ? curVal : [];
                  const checked = list.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`question-card__option ${checked ? 'question-card__option--selected' : ''}`}
                      onClick={() => {
                        const nextList = checked
                          ? list.filter((v) => v !== opt.value)
                          : [...list, opt.value];
                        setValues({ [q.id]: nextList });
                      }}
                    >
                      <span className="question-card__option-label">
                        {checked ? '☑ ' : '☐ '}
                        {opt.label}
                      </span>
                      {opt.description && (
                        <span className="question-card__option-desc">{opt.description}</span>
                      )}
                    </button>
                  );
                })}
                {q.allowOther && (
                  <div className="question-card__other-row">
                    <button
                      type="button"
                      className={`question-card__option ${
                        Array.isArray(curVal) && curVal.includes('__other__') ? 'question-card__option--selected' : ''
                      }`}
                      onClick={() => {
                        const list = Array.isArray(curVal) ? curVal : [];
                        const nextList = list.includes('__other__')
                          ? list.filter((v) => v !== '__other__')
                          : [...list, '__other__'];
                        setValues({ [q.id]: nextList });
                      }}
                    >
                      <span className="question-card__option-label">
                        {Array.isArray(curVal) && curVal.includes('__other__') ? '☑ ' : '☐ '}Other...
                      </span>
                    </button>
                    {Array.isArray(curVal) && curVal.includes('__other__') && (
                      <input
                        type="text"
                        className="question-card__input"
                        placeholder="Type custom option..."
                        value={otherInputs[q.id] || ''}
                        onChange={(e) => setOtherInputs({ [q.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitCurrentStep();
                        }}
                        autoFocus
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {q.type === 'confirm' && (
              <div className="question-card__confirm-row">
                {q.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`question-card__confirm-btn ${curVal === opt.value ? 'question-card__option--selected' : ''}`}
                    onClick={() => {
                      const next = { [q.id]: opt.value };
                      setValues(next);
                      submitCurrentStep(next);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {(q.type === 'text' || q.type === 'number') && (
              <input
                type={q.type === 'number' ? 'number' : 'text'}
                min={q.min}
                max={q.max}
                step={q.step}
                className="question-card__input"
                placeholder={q.placeholder || (q.type === 'number' ? 'Enter a number...' : 'Type your answer...')}
                value={curVal ?? ''}
                onChange={(e) => setValues({ [q.id]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitCurrentStep();
                }}
                autoFocus
              />
            )}

            {q.type === 'password' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type={showSecrets[q.id] ? 'text' : 'password'}
                  className="question-card__input"
                  placeholder={q.placeholder || 'Enter secret / password...'}
                  value={curVal ?? ''}
                  onChange={(e) => setValues({ [q.id]: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitCurrentStep();
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => setShowSecrets({ [q.id]: !showSecrets[q.id] })}
                  title={showSecrets[q.id] ? 'Hide' : 'Show'}
                >
                  {showSecrets[q.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="question-card__footer">
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleCancel}>
            <X size={13} />
            <span>Skip</span>
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => submitCurrentStep()}>
            <Send size={13} />
            <span>{currentIndex + 1 < questions.length ? 'Next' : 'Submit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

