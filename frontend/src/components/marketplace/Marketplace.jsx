import React, { useState } from 'react';
import { Search, Blocks, Sparkles, X } from 'lucide-react';
import { pluginService, PLUGIN_CATEGORIES } from '../../services/pluginService';
import { PluginCard } from './PluginCard';
import { PluginDetails } from './PluginDetails';
import { Button } from '../common/Button';

export function Marketplace() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [plugins, setPlugins] = useState(() => pluginService.getPlugins());
  const [activePluginForDetails, setActivePluginForDetails] = useState(null);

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
              Extend Agentic Harness with specialized tools, autonomous research modules, and sandboxed integrations.{' '}
              <strong>{installedCount}</strong> installed · <strong>{enabledCount}</strong> active.
            </p>
          </div>

          <div className="marketplace__search-bar">
            <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              type="text"
              className="auth-form__input"
              placeholder="Search tools & plugins..."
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

        {/* Category Pills */}
        <div className="marketplace__categories">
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

        {/* Plugin Cards Grid or Empty State */}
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
