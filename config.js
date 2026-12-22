/* ============================================================
   SETTINGS — this is the only file you need to edit.
   ============================================================ */
window.QUIZ_CONFIG = {

  // Where scores are saved. Choose one:
  //   'supabase'   – Supabase database (recommended for 10,000+ players)
  //   'appsscript' – Google Sheet through Google Apps Script
  //   'rest'       – your own server / any software that follows the API in README.md
  //   'none'       – practice only, nothing is saved
  backend: 'supabase',

  // --- Supabase (Project Settings > API) ---
  supabaseUrl: 'https://kitfltpaffxlirtpkkdl.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtpdGZsdHBhZmZ4bGlydHBra2RsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5MTkzMDcsImV4cCI6MjExMzQ5NTMwN30.80QUbKHEPyA4s4CLUK2vuPbTP82Bc2E8XQOPy2-L9t8',

  // --- Google Apps Script (the Web app URL ending in /exec) ---
  appsScriptUrl: 'https://script.google.com/macros/s/YOUR-DEPLOYMENT-ID/exec',

  // --- Your own server ---
  restSubmitUrl: 'https://your-server.example/api/results',   // receives POST
  restResultsUrl: 'https://your-server.example/api/results',  // answers GET ?key=...

  // Questions in each quiz (taken at random from the banks in data.js)
  questions: { signs: 8, rules: 6, situations: 6 },

  // Score needed to "pass"
  passPercent: 60,

  // Dashboard refresh interval in seconds
  dashboardRefresh: 60
};
