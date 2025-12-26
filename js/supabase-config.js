


import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';



const supabaseUrl = 'https://kgezsedqvjusqhnygguw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtnZXpzZWRxdmp1c3FobnlnZ3V3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNjI5OTgsImV4cCI6MjA4MDkzODk5OH0.gFnR2vsVcjzt3VYTHNU3EX1tt7kZ_OHySv8B6JAQCEE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


export default supabase;

