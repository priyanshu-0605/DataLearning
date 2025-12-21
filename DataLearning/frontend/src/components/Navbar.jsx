import React, { useState, useEffect } from 'react';
import { Bot, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Check local storage or system preference
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      localStorage.theme = 'dark';
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      localStorage.theme = 'light';
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <nav className="w-full py-4 px-8 flex items-center justify-between border-b border-[rgba(255,215,0,0.2)] bg-black/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="flex items-center gap-2">
        <Bot className="w-8 h-8 text-[#FFD700]" />
        <h1 className="text-2xl font-extrabold tracking-wider text-[#FFD700] font-mono">
          DataLearning
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {/* Removed redundant subtitle, will affect home page hero */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-[#1A1A1A] transition-colors border border-transparent hover:border-[#FFD700]/50"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-[#FFD700]" />
          ) : (
            <Moon className="w-5 h-5 text-[#FFD700]" />
          )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
