import { Link } from 'react-router-dom';
import {
  Wind,
  ArrowRight,
  MapPinned,
  Clock,
  ShieldCheck,
  Activity,
  TrendingUp,
  BellRing,
  CheckCircle2,
  CloudFog,
} from 'lucide-react';
import { AQI_CATEGORIES } from '../utils/aqiUtils';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">AirAware</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-primary bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
                Clear Air Window
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-primary transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-primary transition">
              How It Works
            </a>
            <a href="#why-it-matters" className="hover:text-primary transition">
              Why Sports Need It
            </a>
            <a href="#aqi-scale" className="hover:text-primary transition">
              AQI Scale
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/compare"
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-primary transition"
            >
              Compare Grounds
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-primary text-white hover:bg-teal-800 transition shadow-sm"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-primary text-xs font-semibold">
              <CloudFog className="w-3.5 h-3.5" />
              WeMakeDevs &times; AWS Winter Hacks 2026 &bull; Breathe Better. Play Smarter.
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Find Your Clear Air Window.
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
              AirAware is an intelligent winter outdoor activity planner built for cricket
              captains, coaches, students, and athletes. Compare nearby grounds, inspect monitoring
              station distance and reading freshness, and make informed practice decisions.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-teal-800 transition shadow-sm"
              >
                Explore Air Quality
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 transition"
              >
                How It Works
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Indian National AQI Standard
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Haversine Station Distance
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                AWS Serverless Architecture
              </span>
            </div>
          </div>

          {/* Hero Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Demo City Snapshot
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">Dhanbad, Jharkhand</h2>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-primary border border-teal-200">
                  Live AQI &amp; Ground Planner
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500">Comparatively Better</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">IIT (ISM) Ground</p>
                  <p className="text-xs text-primary font-semibold mt-1">Lower station AQI &bull; 1.8 km</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500">Data Transparency</span>
                  <p className="text-sm font-bold text-slate-900 mt-1">Freshness Verified</p>
                  <p className="text-xs text-slate-600 mt-1">Timestamps &amp; source shown</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Actionable Guidance</span>
                  <span className="text-primary">Not just raw numbers</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  &ldquo;Ranks grounds using AQI, PM2.5, PM10, reading freshness, and monitoring
                  station proximity — penalizing stale or distant data.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Overview */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Built for Outdoor Decision-Making
          </h2>
          <p className="text-slate-600 mt-2">
            Existing AQI apps stop at showing a single city number. AirAware translates monitoring
            data into clear ground comparisons and practice guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: MapPinned,
              title: 'Smart Ground Comparison',
              desc: 'Compare multiple cricket grounds and sports complexes side by side with interactive Leaflet maps and Haversine station distances.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Data Freshness',
              desc: 'Every reading displays its monitoring station, observation timestamp, data source, and whether it is Live, Cached, or Demo.',
            },
            {
              icon: Activity,
              title: 'Recommendation Engine',
              desc: 'Scores locations using AQI, PM2.5, PM10, freshness, and station proximity — never letting stale data produce confident advice.',
            },
            {
              icon: TrendingUp,
              title: 'Historical AQI Trends',
              desc: 'Inspect 24-hour, 7-day, and 30-day AQI, PM2.5, and PM10 patterns before scheduling morning or afternoon sessions.',
            },
            {
              icon: BellRing,
              title: 'Threshold Alerts',
              desc: 'Configure custom AQI thresholds per ground or city with in-app notifications and optional Amazon SNS integration.',
            },
            {
              icon: Clock,
              title: 'Automated AWS Ingestion',
              desc: 'EventBridge schedules Lambda ingestion into DynamoDB so teams can inspect reliable cached observations anytime.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-primary flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How AirAware Works</h2>
            <p className="text-slate-600 mt-2">
              From raw monitoring station observations to an actionable outdoor sports plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Collect & Normalize',
                desc: 'EventBridge triggers AWS Lambda to fetch air-quality and weather observations and normalize them to Indian National AQI standards.',
              },
              {
                step: '02',
                title: 'Map Ground Proximity',
                desc: 'Each cricket ground is matched to nearby monitoring stations using the Haversine distance formula.',
              },
              {
                step: '03',
                title: 'Score & Penalize Stale Data',
                desc: 'Our recommendation engine ranks grounds while penalizing outdated timestamps and distant stations.',
              },
              {
                step: '04',
                title: 'Plan Your Session',
                desc: 'Captains and coaches compare grounds on the map, review advisories, and decide when and where to practice.',
              },
            ].map((item) => (
              <div key={item.step} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                <span className="text-xs font-extrabold text-primary tracking-wider">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Air Quality Matters */}
      <section id="why-it-matters" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Why Air Quality Matters for Winter Sports
            </h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              During winter temperature inversions, PM2.5 and PM10 particulate matter become trapped
              near the ground. Athletes performing strenuous cardiovascular exercise inhale
              significantly more air per minute, increasing exposure to fine particulates.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              AirAware helps teams avoid high-exposure sessions, choose comparatively cleaner
              venues, and respect official public-health advisories.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/10">
              <p className="text-2xl font-extrabold text-secondary">PM2.5 &amp; PM10</p>
              <p className="text-xs text-slate-300 mt-1">
                Tracked alongside overall AQI so coaches see fine particulate load clearly.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/10">
              <p className="text-2xl font-extrabold text-secondary">No False Safety</p>
              <p className="text-xs text-slate-300 mt-1">
                Lower AQI among two poor grounds never gets labeled as medically safe.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AQI Categories */}
      <section id="aqi-scale" className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Indian National AQI Categories</h2>
          <p className="text-sm text-slate-600 mt-1">
            AirAware maps readings and outdoor activity guidance to official Indian AQI brackets.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AQI_CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3.5"
            >
              <span
                className="w-3.5 h-3.5 rounded-full mt-1 shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">{cat.label}</span>
                  <span className="text-xs font-medium text-slate-500">
                    ({cat.min}&ndash;{cat.max})
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{cat.advisory}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Wind className="w-4 h-4 text-primary" />
            AirAware &mdash; Breathe Better. Play Smarter.
          </div>
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="hover:text-primary transition">
              Dashboard
            </Link>
            <Link to="/compare" className="hover:text-primary transition">
              Compare Grounds
            </Link>
            <Link to="/alerts" className="hover:text-primary transition">
              Alerts
            </Link>
          </div>
          <p className="text-xs">WeMakeDevs &times; AWS Winter Hacks 2026 (Clear Air Window)</p>
        </div>
      </footer>
    </div>
  );
}
