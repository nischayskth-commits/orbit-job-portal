import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search, MapPin, BriefcaseBusiness, ArrowUpRight, Sparkles,
  SlidersHorizontal, RefreshCw, Code2, Zap, GraduationCap,
  Building2, CalendarDays, X, ArrowLeft, CheckCircle2, Clock3,
  Bookmark, Users, ListChecks, Send, Moon, Sun, LogIn, LogOut,
  UserCircle2
} from 'lucide-react';
import './styles.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const cities = ['All cities', 'Bengaluru', 'Pune', 'Mumbai', 'Hyderabad', 'Chennai', 'New Delhi', 'Gurugram'];
const palette = ['lavender', 'mint', 'peach', 'blue', 'rose'];

const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'OR';

// Search every useful text field locally so company names are searchable even
// when the backend's q parameter only searches job titles.
const getSearchableJobText = job => [
  job.title,
  job.company,
  job.description,
  job.job_description,
  job.jobDescription,
  job.summary,
  job.location,
  job.city,
  job.category,
  job.experience,
  job.skills,
  job.requirements
].flat().filter(Boolean).join(' ').toLocaleLowerCase();

const getRoleInfo = (title = '') => {
  const role = title.toLowerCase();
  const common = {
    responsibilities: ['Support day-to-day team activities.', 'Complete assigned tasks responsibly.', 'Communicate with team members.', 'Learn relevant tools and processes.', 'Contribute to team goals.'],
    skills: ['Communication', 'Teamwork', 'Problem solving', 'Time management', 'Willingness to learn'],
    qualifications: ['Relevant educational background or interest.', 'Good communication skills.', 'Ability to work collaboratively.', 'Interest in learning new skills.']
  };
  if (role.includes('frontend')) return {
    category: 'Technology',
    about: 'Work on user-facing web applications and create smooth, accessible and responsive digital experiences. This sample description is not an employer-verified job description.',
    responsibilities: ['Build responsive user interfaces for web applications.', 'Work with designers to translate ideas into usable screens.', 'Write clean, reusable and maintainable code.', 'Test features and fix interface issues.', 'Collaborate with other developers on product improvements.'],
    skills: ['HTML', 'CSS', 'JavaScript', 'React basics', 'Responsive design', 'Git'],
    qualifications: ['Degree or learning background in Computer Science or a related field.', 'Understanding of web development fundamentals.', 'Projects or practical experience are helpful.', 'Good communication and problem-solving skills.']
  };
  if (role.includes('backend') || role.includes('software engineer')) return {
    category: 'Technology',
    about: 'Contribute to software development by building, improving and maintaining application features. This is sample role information, not a verified company description.',
    responsibilities: ['Develop and maintain application features.', 'Write readable and maintainable code.', 'Debug issues and help improve application performance.', 'Work with APIs and databases.', 'Collaborate with frontend developers and team members.'],
    skills: ['Programming fundamentals', 'Python or Java', 'APIs', 'Databases', 'Problem solving', 'Git'],
    qualifications: ['Background in Computer Science or a related discipline.', 'Understanding of programming fundamentals.', 'Interest in software development.', 'Ability to learn new tools and technologies.']
  };
  if (role.includes('data analyst')) return {
    category: 'Data & Analytics',
    about: 'Support data-driven decision-making by organizing information, analyzing trends and presenting useful findings. This is sample role information, not an employer-verified JD.',
    responsibilities: ['Collect and organize data from different sources.', 'Clean datasets and check data quality.', 'Analyze trends and identify useful patterns.', 'Prepare reports and dashboards.', 'Share findings with relevant team members.'],
    skills: ['Excel', 'SQL basics', 'Data analysis', 'Charts and dashboards', 'Statistics basics', 'Communication'],
    qualifications: ['Interest in data and analytical problem-solving.', 'Basic understanding of spreadsheets.', 'Knowledge of SQL or visualization tools is helpful.', 'Attention to detail.']
  };
  if (role.includes('graphic designer')) return {
    category: 'Design',
    about: 'Help create visual content and digital experiences that communicate ideas clearly. This is sample role information, not a verified company description.',
    responsibilities: ['Create visual concepts for digital content.', 'Prepare design assets for different platforms.', 'Work with team members to understand design requirements.', 'Maintain consistency across visual materials.', 'Review and improve designs based on feedback.'],
    skills: ['Visual design', 'Typography', 'Color theory', 'Figma', 'Canva or Adobe tools', 'Creativity'],
    qualifications: ['Interest in graphic and visual design.', 'A portfolio or sample projects are helpful.', 'Understanding of basic design principles.', 'Ability to accept and apply feedback.']
  };
  if (role.includes('product manager')) return {
    category: 'Product',
    about: 'Support product planning and coordination by understanding user needs, organizing requirements and working with cross-functional teams. This is sample content, not an employer-verified JD.',
    responsibilities: ['Research user needs and product opportunities.', 'Help organize product requirements.', 'Coordinate with design and engineering teams.', 'Track progress on product tasks.', 'Communicate updates and findings.'],
    skills: ['Communication', 'Problem solving', 'Product thinking', 'Research', 'Documentation', 'Analytical skills'],
    qualifications: ['Interest in technology and product development.', 'Good written and verbal communication.', 'Organizational and analytical skills.', 'Willingness to learn product processes.']
  };
  if (role.includes('marketing')) return {
    category: 'Marketing',
    about: 'Assist with marketing activities, audience research and content initiatives. This sample description is for the project demonstration and is not verified by the employer.',
    responsibilities: ['Support marketing campaigns and activities.', 'Research audiences and market trends.', 'Help prepare content and campaign materials.', 'Track basic campaign performance.', 'Coordinate with the marketing team.'],
    skills: ['Communication', 'Content writing', 'Research', 'Creativity', 'Social media basics', 'Organization'],
    qualifications: ['Interest in marketing and communication.', 'Creative thinking and attention to detail.', 'Basic digital skills.', 'Willingness to learn.']
  };
  if (role.includes('business development') || role.includes('sales')) return {
    category: 'Business',
    about: 'Support business growth through research, communication and relationship-building activities. This is sample role information and is not a verified company JD.',
    responsibilities: ['Research potential customers and business opportunities.', 'Support outreach and communication activities.', 'Maintain organized customer information.', 'Coordinate with internal teams.', 'Help track business development activities.'],
    skills: ['Communication', 'Research', 'Relationship building', 'Organization', 'Negotiation basics', 'Teamwork'],
    qualifications: ['Interest in business development or sales.', 'Good communication skills.', 'Confidence in working with people.', 'Willingness to learn and collaborate.']
  };
  return { category: 'General', about: 'Explore this opportunity and learn about the responsibilities, skills and qualifications associated with this role. This is sample project content, not a verified employer description.', ...common };
};

function App() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All cities');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplied, setShowApplied] = useState(
    () => sessionStorage.getItem('orbit-page') === 'applications'
  );
  const [theme, setTheme] = useState(() => localStorage.getItem('orbit-theme') || 'light');
  const [token, setToken] = useState(() => sessionStorage.getItem('orbit-token') || '');
  const [user, setUser] = useState(null);
  const [resetToken, setResetToken] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return window.location.pathname === '/reset-password' ? (p.get('token') || '') : '';
  });

  const [authMode, setAuthMode] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    if (window.location.pathname === '/reset-password' && p.get('token')) return 'reset';
    return sessionStorage.getItem('orbit-token') ? '' : 'login';
  });

  const [authNotice, setAuthNotice] = useState('');
  const [appliedIds, setAppliedIds] = useState([]);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    sessionStorage.setItem('orbit-page', showApplied ? 'applications' : 'home');
  }, [showApplied]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('orbit-theme', theme);
  }, [theme]);

  const clearSession = () => {
    sessionStorage.removeItem('orbit-token');
    setToken('');
    setUser(null);
    setAppliedIds([]);
    setShowApplied(false);
    sessionStorage.setItem('orbit-page', 'home');
    setAuthMode('login');
  };

  const requestWithAuth = async (path, options = {}, activeToken = token) => {
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if (activeToken) headers.Authorization = `Bearer ${activeToken}`;
    return fetch(`${API_BASE}${path}`, { ...options, headers });
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await requestWithAuth('/auth/me', {}, token);
        if (response.status === 401) { clearSession(); return; }
        if (!response.ok) throw new Error('Could not verify this session.');
        const payload = await response.json();
        if (!cancelled) setUser(payload.user || payload);
      } catch {
        if (!cancelled) setAuthNotice('Could not verify your session. Please sign in again.');
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  useEffect(() => {
    if (!token) { setAppliedIds([]); return; }
    let cancelled = false;
    (async () => {
      try {
        const response = await requestWithAuth('/applications', {}, token);
        if (response.status === 401) { clearSession(); return; }
        if (!response.ok) throw new Error('Could not load your applications.');
        const payload = await response.json();
        const records = Array.isArray(payload) ? payload : (payload.applications || payload.items || []);
        const ids = records.map(item => String(item.job_id ?? item.jobId ?? item.job?.id ?? '')).filter(Boolean);
        if (!cancelled) setAppliedIds([...new Set(ids)]);
      } catch {
        if (!cancelled) setAuthNotice('Your applications could not be loaded. Please refresh.');
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  // Fetch the job feed without the backend q filter. The frontend performs
  // matching across company, title, description and location below.
  useEffect(() => {
    const controller = new AbortController();
    async function loadJobs() {
      setLoading(true); setError('');
      const params = new URLSearchParams({ fresher_only: 'true' });
      if (city !== 'All cities') params.set('city', city);
      try {
        const response = await fetch(`${API_BASE}/jobs?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Job service returned ${response.status}`);
        const payload = await response.json();
        setJobs(Array.isArray(payload.jobs) ? payload.jobs : []);
      } catch (err) {
        if (err.name !== 'AbortError') setError('We could not reach the job feed. Please check that the Python API is running.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    const timer = setTimeout(loadJobs, 220);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [city, refresh]);

  useEffect(() => {
    if (showApplied && !loading && !selectedJob && !authMode) {
      document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showApplied, loading, selectedJob, authMode]);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return jobs.filter(job => {
      const matchesApplication = !showApplied || appliedIds.includes(String(job.id));
      const matchesQuery = !normalizedQuery || getSearchableJobText(job).includes(normalizedQuery);
      return matchesApplication && matchesQuery;
    });
  }, [jobs, showApplied, appliedIds, query]);

  const handleAuth = async ({ mode, name, email, password, resetToken: suppliedResetToken }) => {
    setAuthNotice('');
    const path = mode === 'register' ? '/auth/register'
      : mode === 'forgot' ? '/auth/forgot-password'
      : mode === 'reset' ? '/auth/reset-password' : '/auth/login';
    const body = mode === 'register' ? { name: name.trim(), email: email.trim(), password }
      : mode === 'forgot' ? { email: email.trim() }
      : mode === 'reset' ? { token: suppliedResetToken || resetToken, new_password: password }
      : { email: email.trim(), password };

    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = String(payload.detail || payload.message || '');
        const lower = detail.toLowerCase();
        const notFound = mode === 'login' && (
          response.status === 404 || lower.includes('user not found') ||
          lower.includes('account not found') || lower.includes('no user') ||
          lower.includes('user does not exist') || lower.includes('account does not exist')
        );
        if (notFound) {
          setAuthMode('register');
          setAuthNotice('No Orbit account was found for this email. Please register to create your account.');
          return;
        }
        if (mode === 'login' && response.status === 401) {
          setAuthNotice('We could not sign you in. Your email or password may be incorrect. If you are new to Orbit, choose “Create an account” below.');
          return;
        }
        setAuthNotice(detail || 'Please check your details and try again.');
        return;
      }
      if (mode === 'reset') {
        setResetToken(''); setAuthMode('login');
        setAuthNotice(payload.message || 'Your password has been changed successfully. Please sign in with your new password.');
        window.history.replaceState({}, document.title, '/');
        return;
      }
      if (mode === 'forgot') {
        setAuthMode('login');
        setAuthNotice(payload.message || 'If an account exists for that email, password-reset instructions will be sent. Check your inbox and spam folder.');
        return;
      }
      if (payload.access_token) {
        sessionStorage.setItem('orbit-token', payload.access_token);
        setToken(payload.access_token);
        setUser(payload.user || { name: name || email.split('@')[0], email });
        setAuthMode(''); setAuthNotice('');
      } else if (mode === 'register') {
        setAuthMode('login'); setAuthNotice('Account created. Please sign in.');
      } else {
        throw new Error('The server did not return a sign-in token. Check the login API response.');
      }
    } catch (err) {
      setAuthNotice(err.message || 'Something went wrong. Please try again.');
    }
  };

  const logout = () => {
    clearSession(); setSelectedJob(null); setAuthNotice('You have been signed out.');
  };

  const markApplied = async job => {
    if (!token) {
      setAuthNotice('Sign in to save this opportunity to your personal applications.');
      setAuthMode('login'); return;
    }
    setApplying(true); setApplyError('');
    try {
      const response = await requestWithAuth('/applications', {
        method: 'POST', body: JSON.stringify({ job_id: String(job.id) })
      });
      if (response.status === 401) { clearSession(); throw new Error('Your session expired. Please sign in again.'); }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || payload.message || 'Could not save this application.');
      setAppliedIds(previous => previous.includes(String(job.id)) ? previous : [...previous, String(job.id)]);
    } catch (err) {
      setApplyError(err.message || 'Could not save this application. Please try again.');
    } finally { setApplying(false); }
  };

  const openJob = job => { setSelectedJob(job); setApplyError(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goBack = () => {
    setSelectedJob(null);
    setApplyError('');
    setShowApplied(false);
    sessionStorage.setItem('orbit-page', 'home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const clearFilters = () => {
    setQuery('');
    setCity('All cities');
    setShowApplied(false);
    sessionStorage.setItem('orbit-page', 'home');
  };
  const openMyApplications = () => {
    setSelectedJob(null);
    setShowApplied(true);
    sessionStorage.setItem('orbit-page', 'applications');
    if (!token) {
      setAuthNotice('Sign in to view applications saved to your account.');
      setAuthMode('login');
    } else {
      document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const backToAllJobs = () => {
    setShowApplied(false);
    sessionStorage.setItem('orbit-page', 'home');
  };

  return (
    <div className="app-shell orbit-shell" data-theme={theme}>
      {!authMode && <header className="topbar">
        <a className="brand" href="#top" onClick={goBack}><span className="brand-mark"><Zap size={19} fill="currentColor" /></span><span>orbit<span className="brand-dot">.</span></span></a>
        <nav>
          <a href="#opportunities" onClick={goBack}>Explore jobs</a>
          <button className="nav-text-button" onClick={openMyApplications}>My applications ({token ? appliedIds.length : '—'})</button>
          <a href="#about" onClick={goBack}>About</a>
        </nav>
        <div className="topbar-actions">
          <button className="theme-toggle" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title="Change theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          {token ? <><span className="signed-in-user"><UserCircle2 size={16} /> {user?.name || user?.email || 'Signed in'}</span><button className="nav-cta account-button" onClick={logout}><LogOut size={15} /> Logout</button></>
            : <button className="nav-cta account-button" onClick={() => { setAuthNotice(''); setAuthMode('login'); }}><LogIn size={15} /> Login</button>}
        </div>
      </header>}

      {authMode ? <AuthPage
        mode={authMode} notice={authNotice} resetToken={resetToken}
        onModeChange={mode => { setAuthNotice(''); setAuthMode(mode); }}
        onSubmit={handleAuth}
      /> : <main id="top">
        {authNotice && <div className="global-notice" role="status"><span>{authNotice}</span><button onClick={() => setAuthNotice('')} aria-label="Dismiss notice"><X size={15} /></button></div>}
        {selectedJob ? <JobDetails
          job={selectedJob} applied={appliedIds.includes(String(selectedJob.id))}
          applying={applying} applyError={applyError}
          onApply={() => markApplied(selectedJob)} onBack={goBack}
        /> : <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</div>
              <h1>Your first job.<br /><span>Big things ahead.</span></h1>
              <p className="hero-sub">A simpler way to discover opportunities built for freshers. Find a role that gets your career moving.</p>
              <a className="hero-link" href="#opportunities">Explore opportunities <ArrowUpRight size={16} /></a>
              <div className="trust-row"><div className="avatar-stack"><span>J</span><span>F</span><span>G</span><span>+</span></div><span>Made for the next generation of talent</span></div>
            </div>
            <div className="hero-art" aria-label="Career growth illustration">
              <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="sun"></div>
              <div className="art-card card-main"><div className="mini-label">YOUR NEXT MOVE</div><div className="chart-line"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><div className="chart-caption"><strong>Career, in motion.</strong><span>One opportunity at a time</span></div></div>
              <div className="floating-tag tag-top"><span className="tag-icon"><GraduationCap size={16} /></span><span><b>Fresh start</b><small>New opportunities</small></span></div>
              <div className="floating-tag tag-bottom"><span className="tag-icon tag-green"><Sparkles size={15} /></span><span><b>Find your fit</b><small>Curated job feed</small></span></div>
              <div className="art-star">✳</div>
            </div>
          </section>
          <section className="stats-strip">
            <div><strong>01</strong><span>One place to begin</span></div><div><strong>0–1 yrs</strong><span>Fresher-friendly roles</span></div><div><strong>{token ? appliedIds.length : '—'}</strong><span>Applications tracked</span></div>
          </section>
          <section className="jobs-section" id="opportunities">
            <div className="section-heading">
              <div><div className="eyebrow dark"><span className="eyebrow-dot"></span> THE OPPORTUNITY BOARD</div>
                <h2>{showApplied ? <>Your <span>applications.</span></> : <>Find a role that <span>fits you.</span></>}</h2>
                <p>{showApplied ? 'Your personal application tracker, connected to your Orbit account.' : 'Explore early-career openings and take the first step with confidence.'}</p>
              </div>
              <div className="live-pill"><span></span> Live job feed</div>
            </div>
            <div className="filter-panel">
              <div className="search-box"><Search size={19} /><input aria-label="Search job titles or companies" placeholder="Search roles or companies, e.g. Lotus Health" value={query} onChange={e => setQuery(e.target.value)} />
                {query && <button className="clear-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}</div>
              <div className="filter-divider"></div>
              <div className="city-filter"><MapPin size={18} /><select value={city} onChange={e => setCity(e.target.value)} aria-label="Filter by city">{cities.map(c => <option key={c}>{c}</option>)}</select></div>
              <button className="refresh-btn" onClick={() => setRefresh(x => x + 1)} aria-label="Refresh jobs"><RefreshCw size={17} /></button>
            </div>
            <div className="results-meta"><span>{loading ? 'Finding opportunities…' : `${filteredJobs.length} ${filteredJobs.length === 1 ? 'opportunity' : 'opportunities'} found`}</span><span><SlidersHorizontal size={14} /> Fresher-friendly · Newest first</span></div>
            {showApplied && <button className="back-to-jobs" onClick={backToAllJobs}><ArrowLeft size={16} /> Back to all jobs</button>}
            {error ? <div className="state-card error-state"><div className="state-icon">!</div><h3>Job feed unavailable</h3><p>{error}</p><button className="retry-btn" onClick={() => setRefresh(x => x + 1)}>Try again</button></div>
              : loading ? <div className="job-grid">{[1, 2, 3].map(n => <div className="job-skeleton" key={n}><div className="skeleton-line short"></div><div className="skeleton-line"></div><div className="skeleton-line medium"></div></div>)}</div>
              : filteredJobs.length ? <div className="job-grid">{filteredJobs.map((job, index) => <article className="job-card clickable-job-card" key={job.id || `${job.company}-${job.title}-${index}`}>
                <div className="job-card-top"><div className={`company-avatar ${palette[index % palette.length]}`}>{initials(job.company)}</div><span className="fresh-badge"><span></span> Fresher friendly</span></div>
                <h3>{job.title}</h3><div className="company-name"><Building2 size={14} />{job.company}</div>
                <div className="job-details"><span><MapPin size={14} />{job.city || 'Location not listed'}</span><span><BriefcaseBusiness size={14} />{job.experience || 'Entry level'}</span></div>
                <div className="job-card-bottom"><span><CalendarDays size={14} />{job.posted_on ? new Date(`${job.posted_on}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently posted'}</span><button className="view-job-button" onClick={() => openJob(job)}>View details <ArrowUpRight size={15} /></button></div>
                {appliedIds.includes(String(job.id)) && <div className="card-applied-label"><CheckCircle2 size={14} /> Applied</div>}
              </article>)}</div>
              : <div className="state-card"><div className="state-icon"><Search size={21} /></div><h3>{showApplied ? 'No applications yet' : 'No matching roles just yet'}</h3><p>{showApplied ? (token ? 'When you mark a role as applied, it will appear here for your account.' : 'Sign in to see your personal application list.') : 'Try another keyword or choose a different city to widen your search.'}</p><button className="retry-btn" onClick={showApplied && !token ? () => setAuthMode('login') : clearFilters}>{showApplied && !token ? 'Login' : showApplied ? 'Explore jobs' : 'Clear filters'}</button></div>}
          </section>
          <section className="closing-banner" id="about"><div className="closing-icon"><Code2 size={22} /></div><div><h2>Every great career starts somewhere.</h2><p>Keep learning, keep exploring, and stay open to the opportunity that changes everything.</p></div><a href="#opportunities" onClick={goBack}>Find your opportunity <ArrowUpRight size={16} /></a></section>
        </>}
      </main>}

      <footer>
        <a className="brand footer-brand" href="#top" onClick={goBack}><span className="brand-mark"><Zap size={17} fill="currentColor" /></span><span>orbit<span className="brand-dot">.</span></span></a>
        <span>Built for beginnings. Powered by possibility.</span><span>© {new Date().getFullYear()} Orbit</span>
      </footer>
    </div>
  );
}

function AuthPage({ mode, notice, resetToken, onModeChange, onSubmit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  const submit = async event => {
    event.preventDefault();
    setError('');
    if (isReset && !resetToken) { setError('This reset link is missing its token. Request a new password-reset email.'); return; }
    if (isReset && password !== confirmPassword) { setError('The passwords do not match. Please enter them again.'); return; }
    if ((isRegister || isReset) && password.length < 8) { setError('Password must contain at least 8 characters.'); return; }
    setBusy(true);
    try { await onSubmit({ mode, name, email, password, resetToken }); }
    catch (err) { setError(err.message || 'Please try again.'); }
    finally { setBusy(false); }
  };

  return <main className="auth-page"><section className="auth-card">
    <div className="auth-logo"><Zap size={22} fill="currentColor" /></div><div className="auth-kicker">WELCOME TO ORBIT</div>
    <h1>{isRegister ? 'Create your account' : isForgot ? 'Forgot your password?' : isReset ? 'Choose a new password' : 'Welcome back'}</h1>
    <p className="auth-intro">{isRegister ? 'Create a personal space to track the opportunities you are exploring.' : isForgot ? 'Enter the email address linked to your Orbit account. We’ll send reset instructions if the account exists.' : isReset ? 'Choose a new password for your Orbit account. Your reset link is valid for a limited time.' : 'Sign in to see your saved applications and continue exploring.'}</p>
    {notice && <div className="auth-guidance" role="status">{notice}</div>}{error && <div className="auth-error" role="alert">{error}</div>}
    <form onSubmit={submit} className="auth-form">
      {isRegister && <label>Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" required autoComplete="name" /></label>}
      {!isReset && <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label>}
      {!isForgot && <label>{isReset ? 'New password' : 'Password'}<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={isReset ? 'Enter your new password' : 'Enter your password'} required minLength={8} autoComplete={isRegister || isReset ? 'new-password' : 'current-password'} /></label>}
      {isReset && <label>Confirm new password<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Enter your new password again" required minLength={8} autoComplete="new-password" /></label>}
      {mode === 'login' && <div className="auth-forgot-row"><button type="button" className="auth-text-link" onClick={() => onModeChange('forgot')}>Forgot password?</button></div>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : isForgot ? 'Send reset instructions' : isReset ? 'Update password' : 'Sign in'} <ArrowUpRight size={17} /></button>
    </form>
    <p className="auth-switch">
      {isForgot || isReset ? 'Remembered your password?' : isRegister ? 'Already have an account?' : 'New to Orbit?'}
      <button type="button" onClick={() => onModeChange(isRegister ? 'login' : mode === 'login' ? 'register' : 'login')}>
        {isForgot || isReset || isRegister ? 'Sign in' : 'Create an account'}
      </button>
    </p>
    <p className="auth-privacy">Your application history is tied to your Orbit account.</p>
  </section></main>;
}

function JobDetails({ job, applied, applying, applyError, onApply, onBack }) {
  const info = getRoleInfo(job.title);
  const date = job.posted_on ? new Date(`${job.posted_on}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Recently posted';
  return <section className="details-page">
    <button className="back-to-jobs" onClick={onBack}><ArrowLeft size={17} /> Back to opportunities</button>
    <div className="details-layout"><div className="details-main">
      <div className="details-hero-card"><div className="details-company-avatar">{initials(job.company)}</div><div className="details-eyebrow">{info.category} opportunity</div><h1>{job.title}</h1>
        <div className="details-company"><Building2 size={16} /> {job.company}</div>
        <div className="details-tags"><span><MapPin size={15} /> {job.city || 'Location not listed'}</span><span><BriefcaseBusiness size={15} /> {job.experience || 'Entry level'}</span><span><CalendarDays size={15} /> Posted {date}</span></div>
        <div className="sample-notice"><Sparkles size={16} /> Sample job description for demonstration. Confirm actual role details with the employer.</div>
      </div>
      <div className="details-content-card"><h2>About the role</h2><p>{info.about}</p><div className="details-divider"></div>
        <h2><ListChecks size={20} /> Key responsibilities</h2><ul className="details-list">{info.responsibilities.map((item, i) => <li key={i}>{item}</li>)}</ul><div className="details-divider"></div>
        <h2><Zap size={20} /> Skills you'll need</h2><div className="skill-tags">{info.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="details-divider"></div>
        <h2><GraduationCap size={21} /> Qualifications</h2><ul className="details-list">{info.qualifications.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>
    </div><aside className="details-sidebar"><div className="apply-card"><div className="apply-card-label">YOUR NEXT STEP</div><h3>Interested in this opportunity?</h3><p>Keep track of this role by marking it as applied.</p>
      <button className={`apply-button ${applied ? 'is-applied' : ''}`} onClick={onApply} disabled={applied || applying}>{applied ? <><CheckCircle2 size={18} /> Applied</> : applying ? 'Saving…' : <><Send size={17} /> Apply Now</>}</button>
      {applyError && <div className="apply-error">{applyError}</div>}
      {applied && <div className="applied-confirmation"><CheckCircle2 size={17} /><span>Added to your applications. Your status is saved to your signed-in Orbit account.</span></div>}
      <div className="apply-card-divider"></div>
      <div className="quick-fact"><MapPin size={17} /><div><small>Location</small><strong>{job.city || 'Not specified'}</strong></div></div>
      <div className="quick-fact"><Clock3 size={17} /><div><small>Experience</small><strong>{job.experience || 'Not specified'}</strong></div></div>
      <div className="quick-fact"><Building2 size={17} /><div><small>Company</small><strong>{job.company}</strong></div></div>
      <div className="quick-fact"><Bookmark size={17} /><div><small>Job category</small><strong>{info.category}</strong></div></div>
    </div><div className="details-tip"><Users size={19} /><strong>Before you apply</strong><p>Review the job requirements and verify the opportunity with the employer. This demo records your status in Orbit. It does not submit an application to the employer.</p></div></aside></div>
  </section>;
}

createRoot(document.getElementById('root')).render(<App />);
