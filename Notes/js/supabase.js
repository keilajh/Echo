import { createClient } from 
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";



const supabaseUrl = "https://rpnpwompypkrcthtfwjy.supabase.co";


const supabaseKey = "sb_publishable_GrXhno_P6tQf06zJxu6oOQ_UBHzu_VB";



export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);