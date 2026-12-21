import { createClient } from
    "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://cwuddzdkyzepajnunjtj.supabase.co";
const SUPABASE_KEY = "sb_publishable_-_f6F1IzSnzWExjVKrkHeQ_Way0e9xE";

window.supabaseReady = Promise.resolve(
    createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    )
);