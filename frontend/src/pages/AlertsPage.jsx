import { useState } from 'react';
import { BellRing, Plus, Trash2, CheckCircle2, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAirAware, AVAILABLE_CITIES } from '../context/AirAwareContext';
import { airAwareApi } from '../services/api';

export default function AlertsPage() {
  const { alerts, fetchAlerts, comparisonData, selectedCity } = useAirAware();
  const [locationId, setLocationId] = useState(selectedCity);
  const [threshold, setThreshold] = useState(200);
  const [submitting, setSubmitting] = useState(false);

  const groundOptions = comparisonData?.grounds || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await airAwareApi.createAlert({
        locationId,
        threshold: Number(threshold),
        enabled: true,
      });
      await fetchAlerts();
      toast.success(res.message || 'In-app AQI alert threshold saved');
    } catch (err) {
      toast.error(err.message || 'Could not create alert');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (alert) => {
    try {
      await airAwareApi.toggleAlert(alert.alertId, !alert.enabled);
      await fetchAlerts();
      toast.success(`Alert ${!alert.enabled ? 'enabled' : 'paused'}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update alert');
    }
  };

  const handleDelete = async (alertId) => {
    try {
      await airAwareApi.deleteAlert(alertId);
      await fetchAlerts();
      toast.success('Alert removed');
    } catch (err) {
      toast.error(err.message || 'Failed to delete alert');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-slate-900">AQI Threshold Alerts</h2>
            <p className="text-xs text-slate-500 mt-1">
              Get notified when station AQI exceeds your practice threshold.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
            <Info className="w-3.5 h-3.5" />
            In-App Notification Mode (SNS optional)
          </span>
        </div>

        <form onSubmit={handleCreate} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              City or Ground
            </label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <optgroup label="Cities">
                {AVAILABLE_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </optgroup>
              {groundOptions.length > 0 && (
                <optgroup label="Grounds in Current City">
                  {groundOptions.map((g) => (
                    <option key={g.locationId} value={g.locationId}>
                      {g.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              AQI Threshold (0&ndash;500)
            </label>
            <input
              type="number"
              min={25}
              max={500}
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-white hover:bg-teal-800 disabled:opacity-60 transition"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Create Alert'}
          </button>
        </form>
      </div>

      {/* Configured Alerts List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Configured Alerts</h3>

        {alerts.length === 0 ? (
          <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <BellRing className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No alerts configured yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Add an AQI threshold above to monitor practice conditions automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <div
                key={alert.alertId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      alert.enabled ? 'bg-teal-50 text-primary' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 capitalize">
                      Location: {alert.locationId.replace(/-/g, ' ')}
                    </p>
                    <p className="text-xs text-slate-500">
                      Trigger when AQI &ge; <strong>{alert.threshold}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(alert)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      alert.enabled
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {alert.enabled ? 'Enabled' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(alert.alertId)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                    aria-label="Delete alert"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
