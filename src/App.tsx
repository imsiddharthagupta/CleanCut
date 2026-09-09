import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  ImagePlus,
  Layers3,
  LockKeyhole,
  Menu,
  Moon,
  MousePointer2,
  Palette,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  UploadCloud,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react';

const logo = '/ChatGPT_Image_Sep_9,_2026,_07_24_04_PM.png';
const maxSize = 10 * 1024 * 1024;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

type AppState = 'idle' | 'ready' | 'processing' | 'result';
type FaqItem = { question: string; answer: string };

const faqs: FaqItem[] = [
  { question: 'Is CleanCut free?', answer: 'Yes. The current version of CleanCut is free to use for your everyday background-removal needs.' },
  { question: 'What image formats are supported?', answer: 'You can upload JPG, JPEG, PNG, and WEBP images up to 10 MB.' },
  { question: 'Does the output have a transparent background?', answer: 'Yes. Every result is returned as a PNG with the background removed and transparency preserved.' },
  { question: 'Do I need to install software?', answer: 'No. CleanCut works directly in your browser. The processing API runs securely on your own backend.' },
  { question: 'Is my image stored?', answer: 'No image is permanently stored by the CleanCut backend. The uploaded file is processed in memory and the result is returned directly.' },
];

function formatBytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem('cleancut-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLElement>(null);
  const [state, setState] = useState<AppState>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [demoPosition, setDemoPosition] = useState(52);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cleancut-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setMobileOpen(false);
  };

  const validateAndSetFile = (nextFile: File) => {
    setError('');
    if (!allowedTypes.includes(nextFile.type)) {
      setError('Please choose a JPG, PNG, or WEBP image.');
      return;
    }
    if (nextFile.size > maxSize) {
      setError('That image is larger than 10 MB. Please choose a smaller file.');
      return;
    }
    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
    setResult('');
    setState('ready');
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    if (nextFile) validateAndSetFile(nextFile);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const nextFile = event.dataTransfer.files[0];
    if (nextFile) validateAndSetFile(nextFile);
  };

  const removeBackground = async () => {
    if (!file) return;
    setState('processing');
    setError('');
    try {
      const body = new FormData();
      body.append('image', file);
      const response = await fetch(`${apiUrl}/api/remove-background`, { method: 'POST', body });
      if (!response.ok) throw new Error('processing_failed');
      const blob = await response.blob();
      setResult(URL.createObjectURL(blob));
      setState('result');
    } catch {
      setState('ready');
      setError('Something went wrong while processing your image. Please try again.');
    }
  };

  const reset = () => {
    setFile(null);
    setPreview('');
    setResult('');
    setError('');
    setState('idle');
  };

  const downloadResult = () => {
    if (!result) return;
    const anchor = document.createElement('a');
    anchor.href = result;
    anchor.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'cleancut-image'}.png`;
    anchor.click();
  };

  return (
    <div className="site-shell">
      <header className="nav-wrap">
        <nav className="navbar container" aria-label="Main navigation">
          <a className="brand" href="#top" onClick={() => setMobileOpen(false)}>
            <img src={logo} alt="CleanCut logo" />
            <span>Clean<span>Cut</span></span>
          </a>
          <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            <a href="#top" onClick={() => setMobileOpen(false)}>Home</a>
            <a href="#how-it-works" onClick={() => setMobileOpen(false)}>How It Works</a>
            <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
            <a href="#faq" onClick={() => setMobileOpen(false)}>FAQ</a>
            <button className="theme-toggle" aria-label="Toggle dark mode" onClick={toggleTheme}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
            <button className="button button-small" onClick={scrollToUpload}>Get Started <ArrowRight size={16} /></button>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero container">
          <div className="eyebrow"><span className="eyebrow-dot" /> AI-powered image editing</div>
          <h1>Remove image backgrounds<br /><em>in seconds.</em></h1>
          <p className="hero-copy">CleanCut uses AI to automatically remove backgrounds from your images.<br className="desktop-only" /> Fast, simple, and free.</p>
          <div className="trust-row"><span><ShieldCheck size={15} /> Private & secure</span><span><Zap size={15} /> Results in seconds</span><span><BadgeCheck size={15} /> No software required</span></div>

          <section className={`upload-card ${isDragging ? 'dragging' : ''}`} ref={uploadRef} aria-label="Image upload area">
            {state === 'idle' && (
              <div className="drop-zone" onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex={0}>
                <div className="upload-icon"><UploadCloud size={28} /></div>
                <h2>Drag & drop your image here</h2>
                <p>or <span>click to browse</span></p>
                <button className="button upload-button" onClick={(event) => { event.stopPropagation(); inputRef.current?.click(); }}><ImagePlus size={18} /> Upload Image</button>
                <small>JPG, JPEG, PNG, WEBP <b>•</b> Max file size 10 MB</small>
              </div>
            )}
            {state === 'ready' && file && (
              <div className="selected-file">
                <div className="selected-preview"><img src={preview} alt="Selected preview" /></div>
                <div className="file-details"><span className="file-status"><Check size={14} /> Image ready</span><h2>{file.name}</h2><p>{formatBytes(file.size)} · {file.type.split('/')[1].toUpperCase()}</p><div className="selected-actions"><button className="button" onClick={removeBackground}><WandSparkles size={17} /> Remove Background</button><button className="text-button" onClick={reset}>Choose another image</button></div></div>
              </div>
            )}
            {state === 'processing' && preview && (
              <div className="processing-state"><div className="processing-preview"><img src={preview} alt="Processing preview" /><div className="scan-line" /></div><div className="spinner" /><h2>Removing background<span className="loading-dots">...</span></h2><p>Our AI is processing your image.</p><small>This usually takes just a few seconds.</small></div>
            )}
            {state === 'result' && result && preview && (
              <div className="result-state"><div className="result-heading"><div><span className="file-status"><Check size={14} /> Done</span><h2>Your image is ready</h2></div><button className="icon-button" aria-label="Choose another image" onClick={reset}><X size={19} /></button></div><div className="result-grid"><div><span className="image-label">Original</span><div className="result-image original"><img src={preview} alt="Original" /></div></div><div><span className="image-label">Background removed</span><div className="result-image checkerboard"><img src={result} alt="Background removed result" /></div></div></div><div className="result-actions"><button className="button" onClick={downloadResult}><Download size={17} /> Download PNG</button><button className="text-button" onClick={reset}>Try another image</button></div></div>
            )}
            <input ref={inputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleInput} />
            {error && <div className="error-message"><CircleHelp size={16} /> {error}</div>}
          </section>
          <p className="hero-footnote"><LockKeyhole size={14} /> Your images are processed securely and are not permanently stored.</p>
        </section>

        <section className="logo-strip"><div className="container logo-strip-inner"><span>Trusted for simple, professional edits</span><div><span><ScanLine size={18} /> Creator tools</span><span><Layers3 size={18} /> Built for speed</span><span><ShieldCheck size={18} /> Privacy first</span></div></div></section>

        <section className="section container" id="how-it-works"><div className="section-heading"><div><span className="section-kicker">Simple by design</span><h2>From image to <em>transparent</em><br />in three steps.</h2></div><p>No editing experience needed. CleanCut handles the hard part so you can focus on what comes next.</p></div><div className="steps-grid"><Step number="01" icon={<UploadCloud />} title="Upload" text="Choose an image from your device or drag it into the upload area." /><Step number="02" icon={<WandSparkles />} title="AI removes background" text="Our AI automatically detects the subject and removes the background." /><Step number="03" icon={<ArrowDownToLine />} title="Download" text="Download your clean transparent PNG instantly." /></div></section>

        <section className="section features-section" id="features"><div className="container"><div className="center-heading"><span className="section-kicker">Everything you need</span><h2>Clean results. <em>Every time.</em></h2><p>A focused toolkit for making your images ready for wherever they need to go.</p></div><div className="features-grid"><Feature icon={<Sparkles />} title="AI-Powered" text="Automatically detect and remove image backgrounds." /><Feature icon={<Clock3 />} title="Fast Processing" text="Get a clean, polished result within seconds." /><Feature icon={<Palette />} title="Transparent PNG" text="Download images with a truly transparent background." /><Feature icon={<MousePointer2 />} title="Easy to Use" text="No complicated editing software required." /><Feature icon={<ScanLine />} title="High Quality" text="Preserve the important details around your subject." /><Feature icon={<Zap />} title="Works Everywhere" text="A responsive experience on desktop and mobile." /></div></div></section>

        <section className="section use-cases container"><div className="use-case-copy"><span className="section-kicker">Made for your workflow</span><h2>Perfect for <em>everyone.</em></h2><p>From your online shop to your next presentation, get the polished visuals you need without the busywork.</p><button className="outline-button" onClick={scrollToUpload}>Start editing <ArrowRight size={16} /></button></div><div className="use-case-list"><UseCase title="E-commerce product photos" number="01" /><UseCase title="Social media creators" number="02" /><UseCase title="Profile pictures" number="03" /><UseCase title="Marketing materials" number="04" /><UseCase title="Presentations" number="05" /><UseCase title="Graphic designers" number="06" /></div></section>

        <section className="demo-section"><div className="container"><div className="center-heading"><span className="section-kicker">See the difference</span><h2>Clarity you can <em>see.</em></h2><p>Compare the original image with a clean, background-free result.</p></div><div className="demo-frame"><div className="demo-image demo-original"><img src={logo} alt="Original CleanCut demo" /></div><div className="demo-image demo-removed" style={{ clipPath: `inset(0 0 0 ${demoPosition}%)` }}><img src={logo} alt="Background removed CleanCut demo" /></div><div className="demo-label before">Original</div><div className="demo-label after">Background removed</div><div className="demo-divider" style={{ left: `${demoPosition}%` }}><div className="divider-handle"><ArrowRight size={14} /><ArrowRight size={14} /></div></div><input className="demo-range" type="range" min="15" max="85" value={demoPosition} onChange={(event) => setDemoPosition(Number(event.target.value))} aria-label="Compare original and background removed image" /></div></div></section>

        <section className="section faq-section container" id="faq"><div className="faq-intro"><span className="section-kicker">Questions, answered</span><h2>Good to <em>know.</em></h2><p>Everything you need to know about using CleanCut.</p></div><div className="faq-list">{faqs.map((faq, index) => <div className={`faq-item ${openFaq === index ? 'active' : ''}`} key={faq.question}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{faq.question}</span><ChevronDown size={19} /></button>{openFaq === index && <p>{faq.answer}</p>}</div>)}</div></section>

        <section className="cta-section container"><div><span className="section-kicker light">Make your next image better</span><h2>Ready to remove<br /><em>a background?</em></h2><p>Upload your image and let CleanCut do the work.</p></div><button className="button light-button" onClick={scrollToUpload}>Remove Background <ArrowRight size={17} /></button></section>
      </main>

      <footer className="footer"><div className="container footer-main"><div><a className="brand footer-brand" href="#top"><img src={logo} alt="CleanCut logo" /><span>Clean<span>Cut</span></span></a><p>Remove Background <b>•</b> Instantly</p></div><div className="footer-links"><a href="#top">Home</a><a href="#how-it-works">How It Works</a><a href="#features">Features</a><a href="#faq">FAQ</a><a href="#privacy">Privacy Policy</a><a href="#terms">Terms of Service</a></div></div><div className="container footer-bottom"><span>© 2026 CleanCut. All rights reserved.</span><span>Built for better images.</span></div></footer>
    </div>
  );
}

function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) {
  return <article className="step-card"><span className="step-number">{number}</span><div className="step-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>;
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>;
}

function UseCase({ title, number }: { title: string; number: string }) {
  return <div className="use-case"><span>{number}</span><strong>{title}</strong><ArrowRight size={18} /></div>;
}

export default App;
