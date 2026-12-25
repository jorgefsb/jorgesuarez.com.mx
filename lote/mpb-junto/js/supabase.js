// Supabase Configuration
const SUPABASE_URL = 'https://dbdbbudbwslfcxnxxyqf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_igUl6aY0bSUOGhj0uF67Sg_4Pl9-twM';

// Si la librería no carga (bloqueador, red de oficina), la página abre igual: sólo se apagan el acceso y la lista.
export const supabase = window.supabase?.createClient?.(SUPABASE_URL, SUPABASE_ANON_KEY) ?? null;

/**
 * Lead Capture Function
 */
export async function saveLead(email, source = 'landing') {
    try {
        if (!supabase) throw new Error('sin conexión con la lista');
        const { data, error } = await supabase
            .from('leads')
            .insert([{ email, source, created_at: new Date() }]);

        if (error) throw error;
        return { success: true, data };
    } catch (err) {
        console.error('Error saving lead:', err);
        return { success: false, error: err };
    }
}
