import React, { useCallback, useEffect, useState } from 'react';
import {
  Blocks,
  Check,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { pluginService, PLUGIN_CATEGORIES } from '../../services/pluginService';
import { SKILL_CATEGORY_LABELS, skillMarketplaceService } from '../../services/skillMarketplaceService';
import { BUILTIN_TOOLS } from '../../constants/tools';
import { PluginCard } from './PluginCard';
import { PluginDetails } from './PluginDetails';
import { Button } from '../common/Button';

const TOOL_LABELS = Object.fromEntries(BUILTIN_TOOLS.map(({ id, name }) => [id, name]));

export function Marketplace() {
  const [activeMarketplaceTab, setActiveMarketplaceTab] = useState('plugins');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [plugins, setPlugins] = useState(() => pluginService.getPlugins());
  const [activePluginForDetails, setActivePluginForDetails] = useState(null);
  const [publishedSkills, setPublishedSkills] = useState([]);
  const [installedSkills, setInstalledSkills] = useState([]);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [skillsError, setSkillsError] = useState('');
  const [skillActionError, setSkillActionError] = useState('');

  const refreshSkills = useCallback(async () => {
    setSkillsLoading(true);
    setSkillsError('');
    try {
      setPublishedSkills(await skillMarketplaceService.fetchPublishedSkills());
    } catch (error) {
      setSkillsError(error.message || 'Unable to load published skills.');
    } finally {
      setSkillsLoading(false);
    }
  }, []);

  useEffect(() => {
    skillMarketplaceService.getInstalledSkills({ strict: true })
      .then(setInstalledSkills)
      .catch((error) => setSkillActionError(error.message || 'Unable to load installed skills.'));
    refreshSkills();
  }, [refreshSkills]);

  const handleToggleInstall = (id) => {
    pluginService.toggleInstall(id);
    setPlugins([...pluginService.getPlugins()]);
  };

  const handleToggleEnabled = (id) => {
    pluginService.toggleEnabled(id);
    setPlugins([...pluginService.getPlugins()]);
  };

  const handleSaveConfig = (id, newConfig) => {
    pluginService.updatePluginConfig(id, newConfig);
    setPlugins([...pluginService.getPlugins()]);
  };

  const handleInstallSkill = async (skill) => {
    try {
      await skillMarketplaceService.installSkill(skill);
      setInstalledSkills(await skillMarketplaceService.getInstalledSkills({ strict: true }));
      setSkillActionError('');
    } catch (error) {
      setSkillActionError(error.message || 'Unable to install this skill.');
    }
  };

  const handleUninstallSkill = async (skillId) => {
    try {
      setInstalledSkills(await skillMarketplaceService.uninstallSkill(skillId));
      setSkillActionError('');
    } catch (error) {
      setSkillActionError(error.message || 'Unable to uninstall this skill.');
    }
  };

  const installedCount = plugins.filter((p) => p.installed).length;
  const enabledCount = plugins.filter((p) => p.installed && p.enabled).length;

  const filtered = plugins.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  const filteredSkills = publishedSkills.filter((skill) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return [
      skill.name,
      skill.description,
      skill.category,
      ...skill.tools.map((tool) => `${tool.name} ${tool.description}`),
      ...skill.permissions.map((permission) => TOOL_LABELS[permission] || permission)
    ].some((value) => value.toLowerCase().includes(query));
  });

  return (
    <div className="marketplace" id="marketplace-container">
      <div className="platform-container">
        {/* Hero Header */}
        <section className="platform-hero">
          <div className="platform-hero__copy">
            <span className="platform-eyebrow">
              <Blocks size={12} />
              Agent Capabilities & Registry
            </span>
            <h1 className="platform-title">Agent & Tool Marketplace</h1>
            <p className="platform-subtitle">
              Discover built-in tool integrations and downloadable agent skills.{' '}
              {activeMarketplaceTab === 'plugins'
                ? <><strong>{installedCount}</strong> plugins installed · <strong>{enabledCount}</strong> active.</>
                : <><strong>{installedSkills.length}</strong> skills installed.</>}
            </p>
          </div>

          <div className="marketplace__search-bar">
            <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              type="text"
              className="auth-form__input"
              placeholder={activeMarketplaceTab === 'plugins' ? 'Search tools & plugins...' : 'Search published skills...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="btn-icon"
                style={{ width: '22px', height: '22px' }}
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </section>

        <div className="marketplace__categories" role="tablist" aria-label="Marketplace sections">
          {[
            { id: 'plugins', label: `Plugins (${plugins.length})` },
            { id: 'skills', label: `Skills (${publishedSkills.length})` }
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeMarketplaceTab === id}
              className={`marketplace__category-btn ${activeMarketplaceTab === id ? 'marketplace__category-btn--active' : ''}`}
              onClick={() => {
                setActiveMarketplaceTab(id);
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {activeMarketplaceTab === 'plugins' ? (
          <>
            <div className="marketplace__categories" aria-label="Filter plugins by category">
              {PLUGIN_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`marketplace__category-btn ${selectedCategory === category ? 'marketplace__category-btn--active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state-box">
                <div className="empty-state-box__icon">
                  <Sparkles size={20} />
                </div>
                <div className="empty-state-box__title">No plugins match your filter</div>
                <p className="empty-state-box__desc">
                  Try clearing your search query or selecting another capability category.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="marketplace__grid">
                {filtered.map((plugin) => (
                  <PluginCard
                    key={plugin.id}
                    plugin={plugin}
                    onToggleInstall={handleToggleInstall}
                    onToggleEnabled={handleToggleEnabled}
                    onOpenDetails={setActivePluginForDetails}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <section aria-label="Published agent skills">
            <div className="marketplace__skills-help">
              <ShieldCheck size={18} />
              <span>
                Marketplace bundles download executable JavaScript. It runs in an isolated sandbox and can
                call only the built-in capabilities declared by the publisher.
              </span>
              <Button
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                disabled={skillsLoading}
                onClick={refreshSkills}
              >
                {skillsLoading ? 'Refreshing…' : 'Refresh'}
              </Button>
            </div>

            {skillActionError && <p className="marketplace__skills-error" role="alert">{skillActionError}</p>}
            {skillsError && (
              <div className="empty-state-box marketplace__skills-error-state" role="alert">
                <div className="empty-state-box__title">Published skills are unavailable</div>
                <p className="empty-state-box__desc">{skillsError}</p>
                <Button variant="secondary" size="sm" onClick={refreshSkills}>Retry</Button>
              </div>
            )}
            {skillsLoading && !skillsError && (
              <div className="empty-state-box" role="status">Loading published skills…</div>
            )}
            {!skillsLoading && !skillsError && filteredSkills.length === 0 && (
              <div className="empty-state-box">
                <div className="empty-state-box__icon"><Sparkles size={20} /></div>
                <div className="empty-state-box__title">
                  {publishedSkills.length ? 'No skills match your search' : 'No skills published yet'}
                </div>
                <p className="empty-state-box__desc">
                  {publishedSkills.length
                    ? 'Try another search term.'
                    : 'Published skills will appear here after the portal publishes them.'}
                </p>
              </div>
            )}
            {!skillsLoading && !skillsError && filteredSkills.length > 0 && (
              <div className="marketplace__grid">
                {filteredSkills.map((skill) => {
                  const installed = installedSkills.find((item) => item.id === skill.id);
                  const hasUpdate = installed && installed.version !== skill.version;
                  return (
                    <article className="plugin-card marketplace__skill-card" key={skill.id}>
                      <div className="plugin-card__header">
                        <div className="plugin-card__icon-badge"><Blocks size={20} /></div>
                        <span className="plugin-card__badge">
                          {SKILL_CATEGORY_LABELS[skill.category] || skill.category}
                        </span>
                      </div>
                      <div className="plugin-card__body">
                        <h2 className="plugin-card__name">{skill.name}</h2>
                        <p className="plugin-card__desc">{skill.description}</p>
                        <span className="plugin-card__version">v{skill.version}</span>
                        <div className="marketplace__skill-tools">
                          {skill.tools.map((tool) => (
                            <span className="plugin-card__badge" key={tool.id} title={tool.description}>
                              {tool.name}
                            </span>
                          ))}
                        </div>
                        <div className="marketplace__skill-tools" aria-label="Publisher-declared capabilities">
                          {skill.permissions.map((permission) => (
                            <span className="plugin-card__badge" key={permission}>
                              {TOOL_LABELS[permission] || permission}
                            </span>
                          ))}
                        </div>
                        <details className="marketplace__skill-instructions">
                          <summary>View skill instructions</summary>
                          <pre>{skill.instructions}</pre>
                        </details>
                      </div>
                      <div className="plugin-card__footer">
                        <span className="plugin-card__version">
                          {installed ? `Installed v${installed.version}` : 'Not installed'}
                        </span>
                        <div className="marketplace__skill-actions">
                          <Button
                            variant={installed && !hasUpdate ? 'ghost' : 'primary'}
                            size="sm"
                            icon={installed && !hasUpdate ? Check : Download}
                            disabled={Boolean(installed && !hasUpdate)}
                            onClick={() => handleInstallSkill(skill)}
                          >
                            {installed ? (hasUpdate ? 'Update' : 'Installed') : 'Install'}
                          </Button>
                          {installed && (
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Trash2}
                              onClick={() => handleUninstallSkill(skill.id)}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Details / Config Modal */}
      <PluginDetails
        plugin={activePluginForDetails}
        isOpen={Boolean(activePluginForDetails)}
        onClose={() => setActivePluginForDetails(null)}
        onSaveConfig={handleSaveConfig}
      />
    </div>
  );
}
