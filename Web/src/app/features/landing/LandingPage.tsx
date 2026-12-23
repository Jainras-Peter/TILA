import { Link } from 'react-router-dom';
import { Navbar } from '../../layout/navbar/Navbar';

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-tila-dark text-slate-100 overflow-x-hidden selection:bg-purple-500 selection:text-white font-sans">

      {/* Ambient Radial Background Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-purple-900/25 via-indigo-900/10 to-transparent blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed top-[40%] right-[-10%] w-[600px] h-[600px] bg-purple-600/15 blur-[140px] pointer-events-none z-0 animate-pulse-slow"></div>
      <div className="fixed bottom-[10%] left-[-10%] w-[600px] h-[600px] bg-cyan-600/10 blur-[150px] pointer-events-none z-0"></div>

      {/* Navigation Header */}
      <Navbar />

      {/* HERO SECTION */}
      <section id="hero" className="relative z-10 pt-32 lg:pt-44 pb-20 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-left">

            {/* AI Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-900/40 via-purple-600/30 to-indigo-900/40 border border-purple-400/30 backdrop-blur-md shadow-glow-violet animate-fadeIn">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span className="text-xs sm:text-sm font-semibold tracking-wider text-purple-200 uppercase font-heading">
                Teaching & Intelligent Learning Assistant
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-heading leading-[1.1]">
              The Fastest Way <br className="hidden sm:inline"/>
              <span className="inline-flex items-center gap-3 align-baseline">
                <span className="inline-block px-4 py-1 rounded-2xl bg-gradient-to-r from-purple-500 via-indigo-600 to-purple-700 text-white font-bold text-3xl sm:text-5xl shadow-lg border border-purple-300/30 -rotate-2">
                  TILA
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-purple-300">
                  To Learn & Teach
                </span>
              </span>
            </h1>

            {/* Sub-bullet points matching user design */}
            <div className="space-y-3 pt-2 text-slate-300 text-base sm:text-lg lg:text-xl font-medium">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs mt-0.5 border border-purple-500/30">1</div>
                <p className="text-slate-200">Understand & Chat With Your Docs, Links & Videos</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs mt-0.5 border border-purple-500/30">2</div>
                <p className="text-slate-200">Automate Complex Learning & Quiz Workflows With AI</p>
              </div>
            </div>

            {/* Hero Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                to="/auth/register"
                className="px-8 py-4 rounded-full bg-gradient-to-r from-slate-100 to-slate-200 text-slate-900 font-bold text-base hover:bg-white shadow-xl shadow-purple-900/20 hover:scale-[1.02] transition-all duration-200"
              >
                Get started
              </Link>
              <Link
                to="/auth/login"
                className="px-8 py-4 rounded-full bg-tila-surface/90 hover:bg-tila-surface border border-white/10 text-white font-semibold text-base backdrop-blur-md hover:border-purple-400/40 transition-all duration-200"
              >
                Log In
              </Link>
            </div>

          </div>

          {/* Right Hero Showcase Card (Futuristic Interactive Graphic) */}
          <div className="lg:col-span-5 relative">
            <div className="relative group mx-auto max-w-md lg:max-w-none">

              {/* Outer Glowing Ambient Aura */}
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-400 rounded-3xl blur-2xl opacity-40 group-hover:opacity-70 transition duration-1000 group-hover:duration-200 animate-tilt"></div>

              {/* Glass Panel Container */}
              <div className="relative rounded-3xl bg-tila-surface/90 border border-white/15 p-6 backdrop-blur-2xl shadow-2xl overflow-hidden min-h-[420px] flex flex-col justify-between">

                {/* Card Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
                    <span className="ml-2 text-xs font-mono text-slate-400">Physics_Chapter2_RAG.pdf</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    LIVE AI DEMO
                  </span>
                </div>

                {/* Central Interactive Visual / Chat Preview */}
                <div className="my-6 space-y-4">

                  {/* User Message Bubble */}
                  <div className="flex justify-end">
                    <div className="bg-purple-600/30 border border-purple-400/30 rounded-2xl rounded-tr-none px-4 py-3 text-xs sm:text-sm text-slate-100 max-w-[85%] backdrop-blur-md">
                      "Explain Newton's second law from Chapter 2 and generate 3 practice MCQs."
                    </div>
                  </div>

                  {/* AI Answer Response Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-glow-violet">
                      AI
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 text-xs sm:text-sm text-slate-200 max-w-[90%] backdrop-blur-md space-y-2">
                      <p className="font-semibold text-purple-300">Grounded from Physics_Chapter2.pdf (p. 42-45):</p>
                      <p className="text-slate-300">
                        Newton's Second Law states that force equals mass times acceleration (F = m · a). Acceleration is directly proportional to net force...
                      </p>

                      {/* Simulated MCQ snippet */}
                      <div className="mt-2 pt-2 border-t border-white/10 space-y-1.5">
                        <div className="text-[11px] font-semibold text-cyan-300">Q1. What happens to acceleration if force is doubled?</div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-white/5 p-1.5 rounded-lg border border-purple-500/30">
                          <span className="w-3.5 h-3.5 rounded-full bg-purple-500 flex items-center justify-center text-[9px] font-bold text-white">✓</span>
                          <span>A) Acceleration doubles</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Play Overlay Badge */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-purple-600/40 border border-purple-400/40 flex items-center justify-center text-white">
                      <svg className="w-3.5 h-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                    <span className="text-slate-300 font-medium">Watch 1-Min Interactive Workflow</span>
                  </div>
                  <span className="text-purple-400 font-mono text-[11px]">01:24</span>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* USE CASES / HOW IT WORKS SECTION */}
      <section id="use-cases" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300 text-xs font-semibold uppercase tracking-widest font-heading">
            AI-POWERED WORKFLOW
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-heading text-white tracking-tight leading-tight">
            Upload • Ask • Summarize • Create <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 font-serif italic font-normal">
              How it works
            </span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium pt-2">
            Does switching between 100 tabs, note-taking apps, and generic ChatGPT prompts sound like you?
          </p>
        </div>

        {/* Horizontal Step-by-Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Step 01 */}
          <div className="glass-panel glass-panel-hover p-6 rounded-3xl flex flex-col justify-between space-y-6 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-purple-300 uppercase">Step</span>
              <span className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-xs font-bold text-purple-200">
                01
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-white mb-2">Import Your Sources</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Add anything from PDFs, to word documents, to lecture slides & Youtube videos — Tila can extract and understand it all.
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-purple-400 font-semibold group-hover:text-purple-300">
              <span>PDF, DOCX, TXT</span>
              <span>→</span>
            </div>
          </div>

          {/* Step 02 */}
          <div className="glass-panel glass-panel-hover p-6 rounded-3xl flex flex-col justify-between space-y-6 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-purple-300 uppercase">Step</span>
              <span className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-xs font-bold text-purple-200">
                02
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-white mb-2">Summarise & Chat</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Summarise & chat with your documents to dive deeper. Want to really master a complex chapter? Get instant grounded answers.
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-purple-400 font-semibold group-hover:text-purple-300">
              <span>Grounding RAG</span>
              <span>→</span>
            </div>
          </div>

          {/* Step 03 (Elevated Highlight Card) */}
          <div className="relative p-6 rounded-3xl bg-gradient-to-b from-purple-600 to-indigo-700 text-white flex flex-col justify-between space-y-6 shadow-glow-violet transform lg:-translate-y-2 transition-transform duration-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-purple-200 uppercase">Step</span>
              <span className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-xs font-bold text-white">
                03
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-white mb-2">AI Text Editor</h3>
              <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                Write, edit, and paraphrase in an AI text-editor. Outline, draft, and fine-tune your notes with AI strictly grounded in your materials.
              </p>
            </div>
            <div className="pt-4">
              <Link to="/auth/register" className="block w-full py-2.5 rounded-full bg-white text-purple-900 font-bold text-xs hover:bg-slate-100 transition-colors shadow-md text-center">
                Get started
              </Link>
            </div>
          </div>

          {/* Step 04 */}
          <div className="glass-panel glass-panel-hover p-6 rounded-3xl flex flex-col justify-between space-y-6 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-purple-300 uppercase">Step</span>
              <span className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-xs font-bold text-purple-200">
                04
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-white mb-2">Automate Workflows</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Automate complex, repetitive revision workflows. Generate practice MCQs, study flashcards, and exam prep packages automatically.
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-purple-400 font-semibold group-hover:text-purple-300">
              <span>MCQ & Quiz Generator</span>
              <span>→</span>
            </div>
          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300 text-xs font-semibold uppercase tracking-widest font-heading">
            ANALYZE & LEARN
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-heading text-white tracking-tight">
            What you can use <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Tila</span> for
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Extract insights from research, textbooks, and notes at lightning speed.
          </p>
          <div className="pt-2">
            <Link to="/auth/register" className="inline-block px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm hover:shadow-glow-violet transition-all">
              Get started
            </Link>
          </div>
        </div>

        {/* Features Bento Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Feature Card 1 */}
          <div className="glass-panel glass-panel-hover p-8 rounded-3xl space-y-6 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold font-heading text-white mb-2">Detailed, structured AI summaries</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Automatically generated summaries for all of your knowledge — from complex academic PDFs to lecture slides and videos.
              </p>
            </div>
            {/* Mock UI card inner preview */}
            <div className="bg-tila-dark/80 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <div className="flex items-center justify-between text-purple-300 font-mono text-[11px]">
                <span>Summary Breakdown</span>
                <span>3 Key Concepts</span>
              </div>
              <div className="h-2 bg-purple-500/30 rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-gradient-to-r from-purple-500 to-cyan-400"></div>
              </div>
              <p className="text-slate-400 text-[11px] font-mono">1. Kinetic theory application • 2. Ideal gas law derivation</p>
            </div>
          </div>

          {/* Feature Card 2 */}
          <div className="glass-panel glass-panel-hover p-8 rounded-3xl space-y-6 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold font-heading text-white mb-2">Chat with your documents</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Skip reading 100s of pages or watching hours of video. Extract exact citations and answers you need, instantly.
              </p>
            </div>
            {/* Mock UI card inner preview */}
            <div className="bg-tila-dark/80 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
                <span className="font-semibold text-slate-200">Q: What is the main proof on Page 14?</span>
              </div>
              <div className="pl-4 border-l-2 border-purple-500 text-slate-400 text-[11px]">
                "Theorem 3.2 shows convergence under Lipschitz continuous gradient assumptions..."
              </div>
            </div>
          </div>

          {/* Feature Card 3 */}
          <div className="glass-panel glass-panel-hover p-8 rounded-3xl space-y-6 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold font-heading text-white mb-2">Easy Collaboration & Study Hubs</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Organize learning materials into subject notebooks and share study environments with peers and educators seamlessly.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-mono">Physics 101</span>
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono">Machine Learning</span>
            </div>
          </div>

          {/* Feature Card 4 */}
          <div className="glass-panel glass-panel-hover p-8 rounded-3xl space-y-6 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold font-heading text-white mb-2">Smart Quiz & Automation Builder</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Streamline your entire revision workflow fast with custom AI prompt templates, auto-generated MCQs, and flashcard queues.
              </p>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-300">Auto-generate 10 MCQs from Chapter 3</span>
              <span className="px-2 py-1 rounded bg-purple-500 text-white font-bold text-[10px]">RUN</span>
            </div>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-xl text-white">TILA<span className="text-purple-500"></span></span>
            <span className="text-slate-500 text-xs sm:text-sm">© 2026 TILA. Teaching & Intelligent Learning Assistant.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#use-cases" className="hover:text-white transition-colors">Use Cases</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
