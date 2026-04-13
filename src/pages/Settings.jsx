import { useState, useRef } from 'react';
import Card from '../components/Card';
import { exportData, importData, loadData } from '../store';

export default function Settings({ data, setData }) {
  const [exportUrl, setExportUrl] = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const [showDanger, setShowDanger] = useState(false);
  const fileRef = useRef();

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    setExportUrl(url);

    // Also trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = `gps-check-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = importData(ev.target.result);
        setData(imported);
        setImportStatus('success');
      } catch (err) {
        setImportStatus('error');
      }
      setTimeout(() => setImportStatus(null), 3000);
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    localStorage.removeItem('gps-check-data');
    setData(loadData());
    setShowDanger(false);
  };

  const updateGoal = (key, value) => {
    const num = parseInt(value) || 0;
    setData(d => ({
      ...d,
      settings: { ...d.settings, [key]: Math.min(100, Math.max(0, num)) },
    }));
  };

  const goals = data.settings || { leverageGoal: 50, supportGoal: 35, noiseGoal: 15 };

  // Storage stats
  const storageSize = new Blob([JSON.stringify(data)]).size;
  const daysLogged = Object.keys(data.days || {}).length;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="pt-2">
        <h1 className="text-xl font-bold">Settings</h1>
        <p className="text-xs text-text-dim">Configure your GPS Check</p>
      </div>

      {/* Goals */}
      <Card title="🎯 Weekly Goals" subtitle="Target percentages for time allocation">
        <div className="space-y-3">
          {[
            { key: 'leverageGoal', label: 'Leverage', emoji: '⚡', color: 'text-leverage' },
            { key: 'supportGoal', label: 'Support', emoji: '⚙️', color: 'text-support' },
            { key: 'noiseGoal', label: 'Noise', emoji: '🔊', color: 'text-noise' },
          ].map(g => (
            <div key={g.key} className="flex items-center gap-3">
              <span className={`text-sm ${g.color} w-24`}>{g.emoji} {g.label}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={goals[g.key]}
                onChange={(e) => updateGoal(g.key, e.target.value)}
                className="flex-1 accent-accent h-1"
              />
              <span className="text-sm font-mono w-10 text-right text-text-dim">{goals[g.key]}%</span>
            </div>
          ))}
          <p className="text-[10px] text-text-muted text-center">
            Total: {goals.leverageGoal + goals.supportGoal + goals.noiseGoal}%
          </p>
        </div>
      </Card>

      {/* Data */}
      <Card title="💾 Data">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-text-dim">
            <span>Days logged</span>
            <span>{daysLogged}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-text-dim">
            <span>Storage used</span>
            <span>{(storageSize / 1024).toFixed(1)} KB</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="flex-1 py-2.5 bg-surface-2 text-sm font-medium rounded-xl hover:bg-surface-3 transition-colors active:scale-[0.98]"
            >
              📤 Export JSON
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex-1 py-2.5 bg-surface-2 text-sm font-medium rounded-xl hover:bg-surface-3 transition-colors active:scale-[0.98]"
            >
              📥 Import JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>

          {importStatus === 'success' && (
            <p className="text-xs text-leverage text-center">✓ Data imported successfully</p>
          )}
          {importStatus === 'error' && (
            <p className="text-xs text-noise text-center">✕ Invalid file format</p>
          )}
        </div>
      </Card>

      {/* Danger Zone */}
      <Card title="⚠️ Danger Zone">
        {!showDanger ? (
          <button
            onClick={() => setShowDanger(true)}
            className="w-full py-2.5 text-sm text-noise border border-noise/30 rounded-xl hover:bg-noise/10 transition-colors"
          >
            Clear All Data
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-noise text-center">This will delete everything. Are you sure?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDanger(false)}
                className="flex-1 py-2.5 bg-surface-2 text-sm rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleClear}
                className="flex-1 py-2.5 bg-noise text-white text-sm font-medium rounded-xl active:scale-[0.98]"
              >
                Delete Everything
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* About */}
      <div className="text-center py-4">
        <p className="text-xs text-text-muted">GPS Check v1.0</p>
        <p className="text-[10px] text-text-muted mt-1">
          Built on Codie Sanchez's daily productivity system
        </p>
      </div>
    </div>
  );
}
