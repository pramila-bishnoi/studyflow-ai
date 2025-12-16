
import React, { useState, useEffect } from 'react';
import { BookOpen, Zap, Copy, Download, RefreshCw, Moon, Sun, FileText, Sparkles, Check, AlertCircle } from 'lucide-react';
import Login from './Login';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function StudyFlowApp() {
  // ---------------- AUTH ----------------
  const [user, setUser] = useState<any>(null);

  // ---------------- APP STATES ----------------
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('full');

  // ---------------- AUTH LISTENER ----------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ---------------- DARK MODE ----------------
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // ---------------- LOGIN SCREEN ----------------
  if (!user) {
    return <Login setUser={setUser} />;
  }

  // ---------------- API CALL ----------------
  const generateNotes = async () => {
    if (!inputText.trim()) {
      setError('Please enter some content to generate notes');
      return;
    }

    setIsLoading(true);
    setError('');
    setOutputText('');

    try {
      const response = await fetch('https://studyflow-backend-79oq.onrender.com/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: inputText,
          mode: mode 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate notes');
      }

      setOutputText(data.notes);
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const downloadPDF = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Study Notes - StudyFlow AI</title>
            <style>
              body { font-family: 'Inter', Arial, sans-serif; padding: 40px; line-height: 1.8; color: #1e293b; }
              h1 { color: #6366f1; font-size: 28px; margin-bottom: 24px; }
              pre { white-space: pre-wrap; font-family: 'Inter', sans-serif; font-size: 14px; line-height: 1.8; }
            </style>
          </head>
          <body>
            <h1>StudyFlow AI - Generated Notes</h1>
            <pre>${outputText}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // ---------------- UI COMPONENTS ----------------
  const Header = () => (
    <header className={`border-b sticky top-0 z-50 backdrop-blur-xl transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-900/80 border-slate-800 shadow-lg shadow-slate-950/20' 
        : 'bg-white/80 border-slate-200 shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <BookOpen className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                StudyFlow AI
              </h1>
              <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                AI-Powered Study Notes
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className={`hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                isDarkMode 
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 shadow-lg shadow-slate-950/30' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 shadow-sm'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{showInstructions ? 'Hide' : 'Show'} Guide</span>
            </button>
            
            <button
              onClick={() => signOut(auth)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                isDarkMode
                  ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                  : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
              }`}
            >
              Logout
            </button>
            
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                isDarkMode 
                  ? 'bg-slate-800 text-amber-400 hover:bg-slate-700 shadow-lg shadow-slate-950/30' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 shadow-sm'
              }`}
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );

  const InstructionsSidebar = () => (
    <div className="lg:col-span-3">
      <div className={`rounded-2xl p-6 border sticky top-24 transition-all duration-300 ${
        isDarkMode 
          ? 'bg-slate-800/50 border-slate-700/50 shadow-2xl shadow-slate-950/50 backdrop-blur-sm' 
          : 'bg-white border-slate-200 shadow-xl shadow-slate-900/5'
      }`}>
        <div className="flex items-center gap-2.5 mb-6">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h2 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Quick Guide
          </h2>
        </div>
        
        <div className="space-y-5">
          {[
            { num: 1, text: 'Paste your lecture notes or study material' },
            { num: 2, text: 'Select your preferred note format' },
            { num: 3, text: 'Click Generate and watch AI work' },
            { num: 4, text: 'Copy, download, or regenerate as needed' }
          ].map((step) => (
            <div key={step.num} className="flex gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="text-white text-xs font-bold">{step.num}</span>
              </div>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {step.text}
              </p>
            </div>
          ))}
        </div>

        <div className={`mt-6 p-4 rounded-xl border ${
          isDarkMode 
            ? 'bg-indigo-500/10 border-indigo-500/20' 
            : 'bg-indigo-50 border-indigo-200'
        }`}>
          <div className="flex items-start gap-2.5">
            <Sparkles className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
              isDarkMode ? 'text-indigo-400' : 'text-indigo-600'
            }`} />
            <div>
              <p className={`text-xs font-semibold mb-1 ${
                isDarkMode ? 'text-indigo-300' : 'text-indigo-900'
              }`}>
                Pro Tip
              </p>
              <p className={`text-xs leading-relaxed ${
                isDarkMode ? 'text-indigo-400/90' : 'text-indigo-700'
              }`}>
                More context = better notes. Include complete sentences and key details for optimal results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const ModeSelector = () => (
    <div className="flex flex-wrap gap-3 mb-8">
      {[
        { id: 'full', label: 'Full Notes', desc: 'Comprehensive & detailed', icon: BookOpen },
        { id: 'summary', label: 'Summary', desc: 'Key points only', icon: Zap },
        { id: 'outline', label: 'Outline', desc: 'Structured headings', icon: FileText }
      ].map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`group relative px-5 py-4 rounded-2xl transition-all duration-300 ${
              isActive
                ? isDarkMode
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-2xl shadow-indigo-500/30'
                  : 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/30'
                : isDarkMode
                ? 'bg-slate-800/50 border-2 border-slate-700/50 hover:border-slate-600 hover:bg-slate-700/50'
                : 'bg-white border-2 border-slate-200 hover:border-indigo-200 hover:shadow-lg shadow-sm'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-5 h-5 ${
                isActive 
                  ? 'text-white' 
                  : isDarkMode 
                  ? 'text-slate-400 group-hover:text-slate-300' 
                  : 'text-slate-600 group-hover:text-indigo-600'
              }`} />
              <div className="text-left">
                <div className={`font-semibold text-sm ${
                  isActive 
                    ? 'text-white' 
                    : isDarkMode 
                    ? 'text-white' 
                    : 'text-slate-900'
                }`}>
                  {m.label}
                </div>
                <div className={`text-xs ${
                  isActive 
                    ? 'text-white/80' 
                    : isDarkMode 
                    ? 'text-slate-500' 
                    : 'text-slate-500'
                }`}>
                  {m.desc}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  const InputSection = () => (
    <div className={`rounded-2xl border p-6 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-800/50 border-slate-700/50 shadow-2xl shadow-slate-950/50' 
        : 'bg-white border-slate-200 shadow-xl shadow-slate-900/5'
    }`}>
      <label className={`flex items-center gap-2 font-semibold text-base mb-4 ${
        isDarkMode ? 'text-white' : 'text-slate-900'
      }`}>
        <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        Paste Your Content
      </label>
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Paste your lecture notes, readings, or study material here...&#10;&#10;Example: Photosynthesis is the process by which plants convert light energy into chemical energy..."
        className={`w-full h-72 p-5 rounded-xl border-2 transition-all duration-200 resize-none text-sm leading-relaxed ${
          isDarkMode
            ? 'bg-slate-900/50 border-slate-700 text-slate-100 placeholder-slate-600 focus:border-indigo-500 focus:bg-slate-900'
            : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:shadow-lg'
        } focus:outline-none`}
      />
      <div className="flex justify-between items-center mt-4">
        <span className={`text-sm font-medium ${
          isDarkMode ? 'text-slate-500' : 'text-slate-500'
        }`}>
          {inputText.length.toLocaleString()} characters
        </span>
        <button
          onClick={generateNotes}
          disabled={isLoading || !inputText.trim()}
          className={`group flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
            isLoading || !inputText.trim()
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5'
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Generate Notes</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const ErrorMessage = () => (
    <div className={`rounded-2xl p-5 border flex items-start gap-3 ${
      isDarkMode 
        ? 'bg-red-500/10 border-red-500/20' 
        : 'bg-red-50 border-red-200'
    }`}>
      <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
        isDarkMode ? 'text-red-400' : 'text-red-600'
      }`} />
      <div>
        <p className={`font-semibold text-sm mb-1 ${
          isDarkMode ? 'text-red-300' : 'text-red-900'
        }`}>
          Error
        </p>
        <p className={`text-sm ${isDarkMode ? 'text-red-400' : 'text-red-700'}`}>
          {error}
        </p>
      </div>
    </div>
  );

  const LoadingState = () => (
    <div className={`rounded-2xl border p-16 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-800/50 border-slate-700/50 shadow-2xl shadow-slate-950/50' 
        : 'bg-white border-slate-200 shadow-xl shadow-slate-900/5'
    }`}>
      <div className="text-center">
        <div className="relative inline-flex items-center justify-center w-20 h-20 mb-6">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl animate-pulse blur-xl opacity-50"></div>
          <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40">
            <Sparkles className="w-10 h-10 text-white animate-pulse" />
          </div>
        </div>
        <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          AI is analyzing your content
        </h3>
        <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Structuring and organizing your study notes...
        </p>
        <div className="flex justify-center gap-2 mt-6">
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );

  const OutputSection = () => (
    <div className={`rounded-2xl border p-6 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-800/50 border-slate-700/50 shadow-2xl shadow-slate-950/50' 
        : 'bg-white border-slate-200 shadow-xl shadow-slate-900/5'
    }`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
        <label className={`flex items-center gap-2 font-semibold text-base ${
          isDarkMode ? 'text-white' : 'text-slate-900'
        }`}>
          <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          Generated Study Notes
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={copyToClipboard}
            className={`group flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
              copySuccess
                ? isDarkMode
                  ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200'
                : isDarkMode
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 border-2 border-slate-600 shadow-lg shadow-slate-950/30'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-2 border-slate-200 shadow-sm'
            }`}
          >
            {copySuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            onClick={downloadPDF}
            className={`group flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
              isDarkMode
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 border-2 border-slate-600 shadow-lg shadow-slate-950/30'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-2 border-slate-200 shadow-sm'
            }`}
          >
            <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>PDF</span>
          </button>
          <button
            onClick={generateNotes}
            className={`group flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
              isDarkMode
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 border-2 border-slate-600 shadow-lg shadow-slate-950/30'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-2 border-slate-200 shadow-sm'
            }`}
          >
            <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
            <span>Regenerate</span>
          </button>
        </div>
      </div>
      <div className={`p-6 rounded-xl text-sm leading-loose whitespace-pre-wrap overflow-auto ${
        isDarkMode 
          ? 'bg-slate-900/70 text-slate-100 border border-slate-700/50' 
          : 'bg-slate-50 text-slate-900 border border-slate-200'
      }`} style={{ maxHeight: '32rem' }}>
        {outputText}
      </div>
    </div>
  );

  const EmptyState = () => (
    <div className={`rounded-2xl border p-20 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-800/30 border-slate-700/50 shadow-2xl shadow-slate-950/50' 
        : 'bg-white border-slate-200 shadow-xl shadow-slate-900/5'
    }`}>
      <div className="text-center">
        <div className="relative inline-flex items-center justify-center w-24 h-24 mb-6">
          <div className={`absolute inset-0 rounded-3xl blur-2xl opacity-30 ${
            isDarkMode ? 'bg-indigo-500' : 'bg-indigo-400'
          }`}></div>
          <div className={`relative w-24 h-24 rounded-3xl flex items-center justify-center ${
            isDarkMode 
              ? 'bg-gradient-to-br from-slate-800 to-slate-700 border-2 border-slate-600' 
              : 'bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200'
          }`}>
            <BookOpen className={`w-12 h-12 ${
              isDarkMode ? 'text-indigo-400' : 'text-indigo-500'
            }`} strokeWidth={1.5} />
          </div>
        </div>
        <h3 className={`text-xl font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          Ready to transform your notes
        </h3>
        <p className={`text-sm max-w-md mx-auto leading-relaxed ${
          isDarkMode ? 'text-slate-400' : 'text-slate-600'
        }`}>
          Paste your lecture content above, select a format, and let our AI create perfectly structured study notes for you
        </p>
      </div>
    </div>
  );

  // ---------------- MAIN RENDER ----------------
  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-950' : 'bg-slate-50'
    }`}>
      <Header />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-8">
          {showInstructions && <InstructionsSidebar />}

          <div className={showInstructions ? 'lg:col-span-9' : 'lg:col-span-12'}>
            <ModeSelector />
            
            <div className="space-y-6">
              <InputSection />
              
              {error && <ErrorMessage />}
              
              {isLoading && <LoadingState />}
              
              {outputText && !isLoading && <OutputSection />}
              
              {!outputText && !isLoading && !error && <EmptyState />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

