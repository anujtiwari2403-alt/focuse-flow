import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { AccentTone, Activity, ActivityCategory } from '../types/focusflow';

const FILTER_TABS: ('All' | ActivityCategory)[] = [
  'All',
  'Core Tech',
  'Algorithms',
  'AI & ML',
  'Custom',
];

const ICON_OPTIONS = ['terminal', 'code', 'hub', 'schema', 'neurology', 'bolt', 'database', 'book'];
const TONE_OPTIONS: { tone: AccentTone; label: string; bg: string }[] = [
  { tone: 'primary', label: 'Violet', bg: 'bg-primary' },
  { tone: 'secondary', label: 'Cyan', bg: 'bg-secondary' },
  { tone: 'tertiary', label: 'Indigo', bg: 'bg-tertiary' },
  { tone: 'violet', label: 'Deep Violet', bg: 'bg-primary-container' },
];

function toneStyles(tone: AccentTone): { stroke: string; text: string; hoverBtn: string } {
  switch (tone) {
    case 'secondary':
    case 'cyan':
      return {
        stroke: '#7bd0ff',
        text: 'text-secondary',
        hoverBtn: 'group-hover:bg-secondary group-hover:text-on-secondary',
      };
    case 'tertiary':
      return {
        stroke: '#b4c5ff',
        text: 'text-tertiary',
        hoverBtn: 'group-hover:bg-tertiary group-hover:text-on-tertiary',
      };
    case 'violet':
      return {
        stroke: '#a078ff',
        text: 'text-primary-container',
        hoverBtn: 'group-hover:bg-primary-container group-hover:text-on-primary-container',
      };
    default:
      return {
        stroke: '#d0bcff',
        text: 'text-primary',
        hoverBtn: 'group-hover:bg-primary group-hover:text-on-primary',
      };
  }
}

function buildSparklinePaths(points: number[]): { line: string; area: string } {
  const max = Math.max(...points, 24);
  const w = 80;
  const h = 24;
  const coords = points.map((val, idx) => {
    const x = points.length > 1 ? (idx / (points.length - 1)) * w : w;
    const y = h - Math.max(2, (val / max) * (h - 4));
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x} ${c.y}`).join(' ');
  const area = `${line} L${w} ${h} L0 ${h} Z`;
  return { line, area };
}

export const ActivitiesView: React.FC = () => {
  const { activities, addActivity, deleteActivity, selectActivityForTimer } = useFocusFlow();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ActivityCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);

  // New Activity Form State
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Custom');
  const [tag, setTag] = useState('Custom');
  const [icon, setIcon] = useState('bolt');
  const [tone, setTone] = useState<AccentTone>('primary');
  const [duration, setDuration] = useState(30);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return activities.filter((act) => {
      const matchesCat = selectedCategory === 'All' || act.category === selectedCategory;
      const matchesQuery =
        !q ||
        act.name.toLowerCase().includes(q) ||
        act.subtitle.toLowerCase().includes(q) ||
        act.tag.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activities, query, selectedCategory]);

  const standardActivities = filtered.filter((a) => !a.isCustom);
  const customActivities = filtered.filter((a) => a.isCustom);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addActivity({
      name: name.trim(),
      subtitle: subtitle.trim(),
      category,
      tag: tag.trim() || 'Custom',
      icon,
      tone,
      defaultDurationMin: duration,
    });
    setName('');
    setSubtitle('');
    setTag('Custom');
    setModalOpen(false);
  };

  const renderCard = (act: Activity) => {
    const styles = toneStyles(act.tone);
    const paths = buildSparklinePaths(act.sparkline);

    return (
      <div
        key={act.id}
        className="group relative p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/20 transition-all shadow-md flex flex-col justify-between gap-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0 ${styles.text}`}
            >
              <Icon name={act.icon} className="text-xl" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-base font-semibold text-on-surface truncate">
                  {act.name}
                </h3>
                <span className={`font-mono text-[11px] ${styles.text}`}>
                  · {act.tag}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">{act.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {act.isCustom && (
              <button
                onClick={() => deleteActivity(act.id)}
                aria-label={`Delete ${act.name}`}
                className="w-9 h-9 rounded-full text-outline hover:text-error hover:bg-error-container/20 flex items-center justify-center transition-colors"
              >
                <Icon name="delete_outline" className="text-lg" />
              </button>
            )}
            <button
              onClick={() => selectActivityForTimer(act.id, true)}
              aria-label={`Start Timer ${act.name}`}
              className={`w-10 h-10 rounded-full bg-surface-container-high ${styles.text} flex items-center justify-center transition-all active:scale-95 shadow-sm ${styles.hoverBtn}`}
            >
              <Icon name="play_arrow" filled className="text-xl" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-outline-variant/15">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-bold tabular-nums text-on-surface">
              {act.weeklyHours.toFixed(1)}
            </span>
            <span className="font-mono text-[11px] text-outline">hrs this week</span>
          </div>
          <svg className="w-20 h-6 overflow-visible" fill="none" viewBox="0 0 80 24" aria-hidden="true">
            <path
              d={paths.line}
              stroke={styles.stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
            <path d={paths.area} fill={styles.stroke} fillOpacity="0.12" />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Action */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface tracking-tight">
            Focus Activities
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Configure routines, track weekly velocity &amp; trigger deep work blocks
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container font-display text-xs font-semibold shadow-[0_0_16px_rgba(160,120,255,0.25)] active:scale-95 transition-all whitespace-nowrap"
        >
          <Icon name="add" className="text-lg" />
          <span>New Custom</span>
        </button>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
            <Icon name="search" className="text-xl" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or filter activities..."
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary/40 transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface"
            >
              <Icon name="close" className="text-base" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          {FILTER_TABS.map((tab) => {
            const active = selectedCategory === tab;
            const count =
              tab === 'All'
                ? activities.length
                : activities.filter((a) => a.category === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setSelectedCategory(tab)}
                className={`px-3 py-2 rounded-lg font-mono text-xs whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-primary/20 text-primary font-semibold'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab === 'All' ? `All (${count})` : tab}
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Domains Grid */}
      {standardActivities.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {standardActivities.map(renderCard)}
        </section>
      )}

      {/* Custom Workspaces Section */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="auto_fix_high" className="text-primary text-xl" />
            <h3 className="font-display text-lg font-semibold text-on-surface">
              Custom Workspaces
            </h3>
          </div>
          <span className="font-mono text-xs text-outline tabular-nums">
            {customActivities.length} active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {customActivities.map(renderCard)}

          <button
            onClick={() => setModalOpen(true)}
            className="p-4 rounded-xl bg-surface-container-lowest/80 hover:bg-surface-container-low border border-dashed border-outline-variant/40 transition-all text-left flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Icon name="add_circle" className="text-2xl" />
              </div>
              <div>
                <span className="font-display text-sm font-semibold text-on-surface block">
                  Craft Custom Focus Routine
                </span>
                <span className="text-xs text-outline">
                  Specify targets, tags, and timer duration
                </span>
              </div>
            </div>
            <Icon
              name="chevron_right"
              className="text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all"
            />
          </button>
        </div>
      </section>

      {filtered.length === 0 && (
        <div className="p-8 rounded-2xl bg-surface-container text-center space-y-2">
          <p className="font-display text-base font-semibold text-on-surface">
            No matching activities
          </p>
          <p className="text-xs text-on-surface-variant">
            Try clearing your search filter or create a new custom workspace.
          </p>
        </div>
      )}

      {/* Create Activity Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-surface-container-high rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl border border-outline-variant/25 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="auto_fix_high" className="text-primary text-xl" />
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  New Focus Routine
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface"
              >
                <Icon name="close" className="text-base" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Activity Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rust Systems"
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline border border-outline-variant/25 focus:outline-none focus:border-primary/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-outline block">Focus Scope</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Async runtime, lifetimes, memory safety"
                className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline border border-outline-variant/25 focus:outline-none focus:border-primary/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:outline-none"
                >
                  <option value="Custom">Custom</option>
                  <option value="Core Tech">Core Tech</option>
                  <option value="Algorithms">Algorithms</option>
                  <option value="AI & ML">AI &amp; ML</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Default Timer (min)</label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm font-mono tabular-nums text-on-surface border border-outline-variant/25 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Icon</label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_OPTIONS.map((ic) => (
                    <button
                      type="button"
                      key={ic}
                      onClick={() => setIcon(ic)}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        icon === ic
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-lowest text-on-surface-variant'
                      }`}
                    >
                      <Icon name={ic} className="text-base" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-xs text-outline block">Accent</label>
                <div className="flex items-center gap-2 h-10">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.tone}
                      aria-label={opt.label}
                      onClick={() => setTone(opt.tone)}
                      className={`w-6 h-6 rounded-full ${opt.bg} ${
                        tone === opt.tone ? 'ring-2 ring-on-surface ring-offset-2 ring-offset-surface-container-high' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-95 transition-colors"
              >
                Create Routine
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
