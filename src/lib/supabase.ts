import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://dgffhvfpamzhmlijdgzt.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjRiYmYwYWMzLWY4Y2UtNDRlZC04MmYxLWJhMmI1OTYxN2Q3NSJ9.eyJwcm9qZWN0SWQiOiJkZ2ZmaHZmcGFtemhtbGlqZGd6dCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzgxMDM2NDcwLCJleHAiOjIwOTYzOTY0NzAsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.h2ks91SPguYjPwuh9G3vu-YLA9rN-iI4QMXu7EAHaRs';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };