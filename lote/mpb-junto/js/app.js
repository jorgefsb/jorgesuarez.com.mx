// ========================================
// MPB - Main Application
// Entry point y orquestación
// ========================================

import WizardManager from './wizard.js';
import { generateMasterPrompt } from './generator.js';
import exportFunctions from './export.js';
import storage from './storage.js';
import { supabase, saveLead } from './supabase.js';
import { applyLang, bindLangSwitch, getLang } from './i18n.js';

class MPBApp {
    constructor() {
        this.app = document.getElementById('app');
        this.currentView = 'landing'; // landing, onboarding, wizard, export
        this.init();
    }

    async init() {
        this.bindChrome();
        applyLang(getLang());

        // Verificar sesión de Supabase
        let session = null;
        try { session = (await supabase?.auth.getSession())?.data?.session || null; }
        catch (err) { console.warn('Sesión no disponible:', err); }
        this.user = session?.user || null;

        // Verificar si hay datos guardados localmente
        const savedData = storage.load();

        if (this.user) {
            this.handleUserLoggedIn(this.user);
        } else if (savedData && savedData.name) {
            this.showWelcomeBack(savedData);
        } else {
            this.showLanding();
        }

        // Suscribirse a cambios de autenticación
        supabase?.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN') {
                this.user = session.user;
                this.handleUserLoggedIn(this.user);
            } else if (event === 'SIGNED_OUT') {
                this.user = null;
                this.showLanding();
            }
        });
    }

    bindChrome() {
        const loginBtn = document.getElementById('login-btn');
        const howBtn = document.getElementById('how-btn');
        const header = document.querySelector('.site-header, papacito-barra');
        const toggle = document.getElementById('nav-toggle');

        const closeMenu = () => {
            if (!header || !toggle) return;
            header.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
        };

        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                closeMenu();
                this.handleLogin();
            });
        }
        if (howBtn) {
            howBtn.addEventListener('click', (e) => {
                e.preventDefault();
                closeMenu();
                this.showHowItWorks();
            });
        }
        if (toggle && header) {
            toggle.addEventListener('click', () => {
                const open = toggle.getAttribute('aria-expanded') === 'true';
                toggle.setAttribute('aria-expanded', String(!open));
                header.classList.toggle('is-open', !open);
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
        document.addEventListener('click', (e) => {
            if (!header || !header.classList.contains('is-open')) return;
            if (!header.contains(e.target)) closeMenu();
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 800) closeMenu();
        });

        bindLangSwitch();
        // Barra común de PapacitoOS: si cambia el idioma desde ahí, el asistente también cambia.
        document.addEventListener('papacito:idioma', (e) => {
            if (e.detail && e.detail.lang && e.detail.lang !== getLang()) applyLang(e.detail.lang);
        });
        document.addEventListener('mpb:lang', () => {
            if (this.currentView === 'wizard' && this.wizard) {
                this.wizard.render();
            }
        });

        const syncHeader = () => {
            if (!header) return;
            const row = header.querySelector('.header-row');
            const height = Math.round((row || header).getBoundingClientRect().height);
            document.body.style.setProperty('--site-header-offset', `${height}px`);
        };
        syncHeader();
        window.addEventListener('resize', syncHeader);
        if (window.ResizeObserver) {
            new ResizeObserver(syncHeader).observe(header);
        }
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(syncHeader);
        }
    }

    showHowItWorks() {
        const panel = document.getElementById('ps-apps');
        const close = panel && !panel.hidden && panel.querySelector('[data-ps-accion="cerrar-apps"]');
        if (close) close.click();
        if (!document.getElementById('how-it-works')) this.showLanding();
        const steps = document.getElementById('how-it-works');
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        steps.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
        steps.focus({ preventScroll: true });
    }

    paint(html) {
        this.app.innerHTML = html;
        applyLang(getLang());
        document.dispatchEvent(new Event('mpb:paint'));
    }

    juiceCopy(el) {
        document.dispatchEvent(new CustomEvent('mpb:copy', { detail: { el } }));
    }

    juiceError(el) {
        document.dispatchEvent(new CustomEvent('mpb:error', { detail: { el } }));
    }

    async handleUserLoggedIn(user) {
        // Intentar obtener perfil de Supabase
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (profile && profile.dna_content) {
            // Usuario con Master Prompt guardado
            this.showLanding(); // O dashboard
        } else {
            this.showLanding();
        }
    }

    async handleLogin() {
        this.paint(`
            <div class="onboarding container text-center" style="min-height: 60vh; display: flex; flex-direction: column; justify-content: center; padding: 40px 20px;">
                <div class="animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">Acceso VIP</span><span data-lang="en" hidden>VIP Access</span></h1>
                    <p class="text-secondary mb-12"><span data-lang="es">Deja tu correo para guardar tu Master Prompt y recibir novedades.</span><span data-lang="en" hidden>Leave your email to save your Master Prompt and get updates.</span></p>
                    
                    <div class="flex flex-col gap-4" style="max-width: 400px; margin: 0 auto;">
                        <input type="email" class="input" id="vip-email" placeholder="tu@email.com" data-placeholder-es="tu@email.com" data-placeholder-en="you@email.com" style="padding: 16px 20px; font-size: 1.1rem; text-align: center; border-radius: 12px;">
                        <div id="vip-error" class="jz-err" role="status" aria-live="polite" style="color: var(--brand-accent, #FF6B35); font-size: 0.9rem; display: none;"></div>
                        <button class="btn btn-cta btn-lg w-full jz-antic" id="vip-submit" type="button" data-jz="jz-tap" style="padding: 16px; font-size: 1.1rem;">
                            <span data-lang="es">Crear mi Master Prompt</span><span data-lang="en" hidden>Create my Master Prompt</span>
                        </button>
                        <button class="btn btn-sm mt-4" id="back-from-login" style="background: transparent; opacity: 0.6;"><span data-lang="es">← Volver al inicio</span><span data-lang="en" hidden>← Back to home</span></button>
                    </div>
                </div>
            </div>
        `);

        const emailInput = document.getElementById('vip-email');
        const errorDiv = document.getElementById('vip-error');

        document.getElementById('vip-submit').addEventListener('click', async () => {
            const email = emailInput.value.trim();
            if (!email || !email.includes('@')) {
                errorDiv.textContent = getLang() === 'en' ? 'Enter a valid email' : 'Escribe un correo válido';
                errorDiv.style.display = 'block';
                this.juiceError(emailInput.closest('.flex') || emailInput);
                return;
            }
            errorDiv.style.display = 'none';
            
            // Save lead to Supabase
            const result = await saveLead(email, 'vip-access');
            
            // Store email locally for the session
            storage.save({ ...(storage.load() || {}), vipEmail: email });
            
            // Proceed to onboarding
            this.showOnboarding();
        });

        emailInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') document.getElementById('vip-submit').click();
        });

        document.getElementById('back-from-login').addEventListener('click', () => this.showLanding());
    }

    async signInWithProvider(provider) {
        if (!supabase) return;
        const { error } = await supabase.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) console.error('Error loggin in:', error);
    }

    showLanding() {
        this.currentView = 'landing';
        this.paint(`
            <div class="landing-page">
                <main class="mpb-hero container">
                    <div class="mpb-hero__text">
                        <h1>
                            <span data-lang="es">No más chats vacíos. <br> Tu IA por fin <span class="text-gradient">te conoce.</span></span>
                            <span data-lang="en" hidden>No more empty chats. <br> Your AI finally <span class="text-gradient">knows you.</span></span>
                        </h1>
                        <p class="mpb-lead">
                            <span data-lang="es">Contestas una sola vez unas preguntas sobre ti y te llevas tu Master Prompt: un texto que pegas en ChatGPT, Claude o Gemini para que ya sepa quién eres, qué haces y cómo te gusta que te respondan.</span>
                            <span data-lang="en" hidden>Answer a few questions about yourself once and get your Master Prompt: a text you paste into ChatGPT, Claude or Gemini so it already knows who you are, what you do and how you like your answers.</span>
                        </p>
                        <button class="btn btn-cta btn-lg jz-antic" id="start-btn" type="button" data-jz="jz-tap">
                            <span data-lang="es">Crear el mío gratis</span><span data-lang="en" hidden>Create mine for free</span>
                        </button>
                        <p class="mpb-note"><span data-lang="es">Para quien ya usa IA. Sin tarjeta de crédito.</span><span data-lang="en" hidden>For people already using AI. No credit card required.</span></p>
                    </div>

                    <div class="mpb-hoja">
                        <p class="mpb-hoja__archivo"><span data-lang="es">mi_master_prompt.md (ejemplo)</span><span data-lang="en" hidden>my_master_prompt.md (example)</span></p>
                        <p class="mpb-hoja__t"><span data-lang="es">Quién soy</span><span data-lang="en" hidden>Who I am</span></p>
                        <p><span data-lang="es">Coordino eventos. Todo el día trato con clientes y proveedores.</span><span data-lang="en" hidden>I run events. I deal with clients and vendors all day.</span></p>
                        <p class="mpb-hoja__t"><span data-lang="es">Cómo quiero que me respondas</span><span data-lang="en" hidden>How I want you to answer</span></p>
                        <p><span data-lang="es">Corto, de tú y sin rodeos. Primero la respuesta, luego el porqué.</span><span data-lang="en" hidden>Short and friendly. The answer first, then the reason.</span></p>
                        <div class="mpb-hoja__fin">
                            <p class="mpb-hoja__t"><span data-lang="es">Mis reglas</span><span data-lang="en" hidden>My rules</span></p>
                            <p><span data-lang="es">Siempre: ponme los pendientes en una lista con fecha.</span><span data-lang="en" hidden>Always: put my to-dos in a list with dates.</span></p>
                            <p><span data-lang="es">Nunca: inventes precios. Si te falta un dato, pregúntame.</span><span data-lang="en" hidden>Never: make up prices. If something is missing, ask me.</span></p>
                        </div>
                        <button type="button" class="jz-moki mpb-hoja__moki" data-jz-moki>
                            <img
                                src="/brand/0.3/moki-parche-derecho-160.webp"
                                width="160"
                                height="171"
                                alt="Moki, astronauta de cartón naranja con parche en la oreja derecha"
                                data-alt-es="Moki, astronauta de cartón naranja con parche en la oreja derecha"
                                data-alt-en="Moki, orange cardboard astronaut with a patch on the right ear"
                                decoding="async">
                        </button>
                    </div>
                </main>

                <section class="mpb-sec container">
                    <div class="mpb-sec__head">
                        <h2><span data-lang="es">¿Por qué sigues presentándote?</span><span data-lang="en" hidden>Why do you keep introducing yourself?</span></h2>
                        <p><span data-lang="es">Cada chat nuevo es un desconocido: no sabe qué herramientas usas, cómo hablas ni qué esperas de un buen trabajo.</span><span data-lang="en" hidden>Every new chat is a stranger: it does not know which tools you use, how you speak or what good work means to you.</span></p>
                    </div>
                    <div class="mpb-chats">
                        <div class="mpb-chat">
                            <h3><span data-lang="es">Sin Master Prompt</span><span data-lang="en" hidden>Without a Master Prompt</span></h3>
                            <p class="mpb-msg mpb-msg--tu"><b><span data-lang="es">Tú:</span><span data-lang="en" hidden>You:</span></b> <span data-lang="es">Avísale a un cliente que la entrega se atrasa dos días.</span><span data-lang="en" hidden>Tell a client the delivery is two days late.</span></p>
                            <p class="mpb-msg"><b><span data-lang="es">IA:</span><span data-lang="en" hidden>AI:</span></b> <span data-lang="es">Estimado cliente: por medio de la presente le informamos...</span><span data-lang="en" hidden>Dear valued customer, we regret to inform you...</span></p>
                            <p class="mpb-msg mpb-msg--tu"><b><span data-lang="es">Tú:</span><span data-lang="en" hidden>You:</span></b> <span data-lang="es">No, a mis clientes les hablo de tú y les escribo corto...</span><span data-lang="en" hidden>No, I keep it short and casual with my clients...</span></p>
                            <p class="mpb-chat__fin"><span data-lang="es">Y otra vez a explicarle, en cada chat nuevo.</span><span data-lang="en" hidden>And you explain it again in every new chat.</span></p>
                        </div>
                        <div class="mpb-chat mpb-chat--con">
                            <h3><span data-lang="es">Con tu Master Prompt</span><span data-lang="en" hidden>With your Master Prompt</span></h3>
                            <p class="mpb-msg mpb-msg--tu"><b><span data-lang="es">Tú:</span><span data-lang="en" hidden>You:</span></b> <span data-lang="es">Avísale a un cliente que la entrega se atrasa dos días.</span><span data-lang="en" hidden>Tell a client the delivery is two days late.</span></p>
                            <p class="mpb-msg"><b><span data-lang="es">IA:</span><span data-lang="en" hidden>AI:</span></b> <span data-lang="es">Hola, tu entrega se atrasa dos días. Te escribo en cuanto salga.</span><span data-lang="en" hidden>Hi! Your delivery is running two days late. I will write as soon as it ships.</span></p>
                            <p class="mpb-msg"><b><span data-lang="es">IA:</span><span data-lang="en" hidden>AI:</span></b> <span data-lang="es">¿Le pongo la fecha nueva? Pásamela, no la tengo.</span><span data-lang="en" hidden>Want the new date in there? Send it to me, I do not have it.</span></p>
                            <p class="mpb-chat__fin"><span data-lang="es">Ya sabía cómo les hablas y que no debe inventar.</span><span data-lang="en" hidden>It already knew how you talk to them and not to make things up.</span></p>
                        </div>
                    </div>
                </section>

                <section id="how-it-works" class="mpb-sec mpb-sec--dos container" tabindex="-1">
                    <div class="mpb-sec__head">
                        <h2><span data-lang="es">Tu Master Prompt en 3 pasos</span><span data-lang="en" hidden>Your Master Prompt in 3 steps</span></h2>
                        <p><span data-lang="es">Contestas, pones tus reglas y lo copias.</span><span data-lang="en" hidden>You answer, set your rules and copy it.</span></p>
                    </div>
                    <ol class="mpb-lista">
                        <li>
                            <h3><span data-lang="es">1. Cuentas quién eres</span><span data-lang="en" hidden>1. Say who you are</span></h3>
                            <p><span data-lang="es">Tu puesto, tu industria, las herramientas que usas y tus manías al trabajar.</span><span data-lang="en" hidden>Your role, your industry, the tools you use and your quirks at work.</span></p>
                        </li>
                        <li>
                            <h3><span data-lang="es">2. Pones tus reglas</span><span data-lang="en" hidden>2. Set your rules</span></h3>
                            <p><span data-lang="es">Qué quieres que haga siempre y qué no quieres que haga nunca.</span><span data-lang="en" hidden>What it should always do and what it should never do.</span></p>
                        </li>
                        <li>
                            <h3><span data-lang="es">3. Lo copias y lo pegas</span><span data-lang="en" hidden>3. Copy and paste it</span></h3>
                            <p><span data-lang="es">Va en las instrucciones personalizadas de tu IA. Cuando algo cambie, lo editas y lo vuelves a pegar.</span><span data-lang="en" hidden>It goes in the custom instructions of your AI. When something changes, edit it and paste it again.</span></p>
                        </li>
                    </ol>
                </section>

                <section class="mpb-sec mpb-sec--dos container">
                    <div class="mpb-sec__head">
                        <h2><span data-lang="es">Te sirve si...</span><span data-lang="en" hidden>It helps if...</span></h2>
                        <p><span data-lang="es">Lo pegas en la IA que ya usas: ChatGPT, Claude, Gemini, Cursor o Perplexity.</span><span data-lang="en" hidden>Paste it into the AI you already use: ChatGPT, Claude, Gemini, Cursor or Perplexity.</span></p>
                    </div>
                    <ul class="mpb-lista">
                        <li>
                            <h3><span data-lang="es">Tratas con clientes todo el día</span><span data-lang="en" hidden>You talk to clients all day</span></h3>
                            <p><span data-lang="es">Escribe como tú les hablas, sin sonar a machote.</span><span data-lang="en" hidden>It writes the way you talk to them, not like a form letter.</span></p>
                        </li>
                        <li>
                            <h3><span data-lang="es">Diriges un negocio</span><span data-lang="en" hidden>You run a business</span></h3>
                            <p><span data-lang="es">Sus propuestas parten de tu visión y de tu equipo.</span><span data-lang="en" hidden>Its suggestions start from your vision and your team.</span></p>
                        </li>
                        <li>
                            <h3><span data-lang="es">Programas</span><span data-lang="en" hidden>You write code</span></h3>
                            <p><span data-lang="es">Respeta tu arquitectura y las herramientas que ya usas.</span><span data-lang="en" hidden>It respects your architecture and the tools you already use.</span></p>
                        </li>
                        <li>
                            <h3><span data-lang="es">Haces contenido</span><span data-lang="en" hidden>You make content</span></h3>
                            <p><span data-lang="es">Mantiene el mismo tono de un texto a otro.</span><span data-lang="en" hidden>It keeps the same tone from one piece to the next.</span></p>
                        </li>
                    </ul>
                </section>

                <section class="mpb-cierre container">
                    <h2><span data-lang="es">Contéstalo una vez y deja de empezar de cero</span><span data-lang="en" hidden>Answer once and stop starting from zero</span></h2>
                    <button class="btn btn-cta btn-lg jz-antic" id="start-btn-2" type="button" data-jz="jz-tap">
                        <span data-lang="es">Crear el mío gratis</span><span data-lang="en" hidden>Create mine for free</span>
                    </button>
                    <p class="mpb-note"><span data-lang="es">Lo que contestas se guarda en este navegador.</span><span data-lang="en" hidden>Your answers are saved in this browser.</span></p>
                </section>
            </div>
        `);

        document.getElementById('start-btn').addEventListener('click', () => this.showOnboarding());
        document.getElementById('start-btn-2').addEventListener('click', () => this.showOnboarding());
    }

    showWelcomeBack(data) {
        this.paint(`
            <div class="welcome-back container text-center" style="min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 40px 20px;">
                <div class="animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">¡Hola de nuevo, ${data.name}!</span><span data-lang="en" hidden>Welcome back, ${data.name}!</span></h1>
                    <p class="text-secondary mb-8"><span data-lang="es">Encontré tu Master Prompt guardado. ¿Qué quieres hacer?</span><span data-lang="en" hidden>I found your saved Master Prompt. What do you want to do?</span></p>

                    <div class="flex justify-center gap-4 flex-wrap">
                        <button class="btn btn-primary btn-lg" id="continue-btn">
                            <span data-lang="es">Continuar editando</span><span data-lang="en" hidden>Keep editing</span>
                        </button>
                        <button class="btn btn-secondary btn-lg" id="new-btn">
                            <span data-lang="es">🆕 Empezar de nuevo</span><span data-lang="en" hidden>🆕 Start over</span>
                        </button>
                    </div>

                    <div class="card mt-8" style="max-width: 600px; margin: 32px auto 0; text-align: left;">
                        <h5 class="mb-4"><span data-lang="es">Tu último prompt guardado:</span><span data-lang="en" hidden>Your last saved prompt:</span></h5>
                        <div class="preview-content" style="max-height: 200px; overflow-y: auto;">
                            ${generateMasterPrompt(data).substring(0, 500)}...
                        </div>
                    </div>
                </div>
            </div >
        `);

        document.getElementById('continue-btn').addEventListener('click', () => this.showWizard());
        document.getElementById('new-btn').addEventListener('click', () => {
            storage.clear();
            this.showOnboarding();
        });
    }

    showOnboarding() {
        this.currentView = 'onboarding';
        this.paint(`
            <div class="onboarding container" style = "min-height: 100vh; padding: 60px 20px;" >
                <div class="text-center mb-12 animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">¿Cómo quieres empezar?</span><span data-lang="en" hidden>How do you want to start?</span></h1>
                    <p class="text-secondary"><span data-lang="es">Elige la opción que mejor se adapte a ti</span><span data-lang="en" hidden>Pick the option that fits you best</span></p>
                </div>
                
                <div class="onboarding-options" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; max-width: 1000px; margin: 0 auto;">
                    
                    <div class="card card-clickable animate-fade-in-up stagger-1" id="opt-scratch">
                        <h4 class="mb-2"><span data-lang="es">Empezar de cero</span><span data-lang="en" hidden>Start from scratch</span></h4>
                        <p class="text-secondary"><span data-lang="es">Wizard guiado paso a paso con ejemplos para elegir. Ideal si nunca has creado un Master Prompt.</span><span data-lang="en" hidden>A step-by-step wizard with examples. Best if you have never created a Master Prompt.</span></p>
                        <span class="badge mt-4"><span data-lang="es">Recomendado para nuevos</span><span data-lang="en" hidden>Recommended for newcomers</span></span>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-2" id="opt-import">
                        <h4 class="mb-2"><span data-lang="es">Importar mi Master Prompt</span><span data-lang="en" hidden>Import my Master Prompt</span></h4>
                        <p class="text-secondary"><span data-lang="es">¿Ya tienes un prompt? Pégalo aquí y lo parseamos para que puedas editarlo y mejorarlo.</span><span data-lang="en" hidden>Already have a prompt? Paste it here and we parse it so you can edit and improve it.</span></p>
                        <span class="badge mt-4"><span data-lang="es">Para usuarios existentes</span><span data-lang="en" hidden>For existing users</span></span>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-3" id="opt-memories">
                        <h4 class="mb-2"><span data-lang="es">Importar de ChatGPT</span><span data-lang="en" hidden>Import from ChatGPT</span></h4>
                        <p class="text-secondary"><span data-lang="es">Pega tus memorias de ChatGPT y extraemos automáticamente tu información.</span><span data-lang="en" hidden>Paste your ChatGPT memories and we extract your info automatically.</span></p>
                        <span class="badge mt-4"><span data-lang="es">¡ChatGPT ya te conoce!</span><span data-lang="en" hidden>ChatGPT already knows you!</span></span>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-4" id="opt-linkedin">
                        <h4 class="mb-2"><span data-lang="es">Importar de LinkedIn</span><span data-lang="en" hidden>Import from LinkedIn</span></h4>
                        <p class="text-secondary"><span data-lang="es">Conecta tu perfil de LinkedIn para pre-llenar tu información profesional.</span><span data-lang="en" hidden>Connect your LinkedIn profile to pre-fill your professional info.</span></p>
                        <span class="badge mt-4"><span data-lang="es">Próximamente</span><span data-lang="en" hidden>Coming soon</span></span>
                    </div>
                    
                </div>
                
                <div class="text-center mt-8">
                    <button class="btn btn-secondary" id="back-landing"><span data-lang="es">← Volver al inicio</span><span data-lang="en" hidden>← Back to home</span></button>
                </div>
            </div >
        `);

        document.getElementById('opt-scratch').addEventListener('click', () => this.showWizard());
        document.getElementById('opt-import').addEventListener('click', () => this.showImportPrompt());
        document.getElementById('opt-memories').addEventListener('click', () => this.showImportMemories());
        document.getElementById('opt-linkedin').addEventListener('click', () => this.showComingSoon('LinkedIn'));
        document.getElementById('back-landing').addEventListener('click', () => this.showLanding());
    }

    showImportPrompt() {
        this.paint(`
            <div class="import-prompt container" style = "max-width: 800px; min-height: 100vh; padding: 60px 20px;" >
                <div class="text-center mb-8 animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">Importar tu Master Prompt</span><span data-lang="en" hidden>Import your Master Prompt</span></h1>
                    <p class="text-secondary"><span data-lang="es">Pega tu Master Prompt existente y lo analizaremos para pre-llenar el wizard.</span><span data-lang="en" hidden>Paste your existing Master Prompt and we will parse it to pre-fill the wizard.</span></p>
                </div>
                
                <div class="card animate-fade-in-up">
                    <textarea class="input textarea" id="import-text" placeholder="Pega aquí tu Master Prompt existente..." data-placeholder-en="Paste your existing Master Prompt here..." style="min-height: 300px;"></textarea>
                    
                    <div class="flex gap-4 justify-center mt-6">
                        <button class="btn btn-secondary" id="back-onboarding"><span data-lang="es">← Volver</span><span data-lang="en" hidden>← Back</span></button>
                        <button class="btn btn-primary" id="analyze-prompt"><span data-lang="es">Analizar y continuar</span><span data-lang="en" hidden>Analyze and continue</span></button>
                    </div>
                </div>
            </div >
        `);

        document.getElementById('back-onboarding').addEventListener('click', () => this.showOnboarding());
        document.getElementById('analyze-prompt').addEventListener('click', () => {
            const field = document.getElementById('import-text');
            const text = field.value;
            if (text.trim()) {
                this.parseExistingPrompt(text);
            } else {
                this.juiceError(field);
            }
        });
    }

    showImportMemories() {
        this.paint(`
            <div class="import-memories container" style = "max-width: 800px; min-height: 100vh; padding: 60px 20px;" >
                <div class="text-center mb-8 animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">Importar Memorias de ChatGPT</span><span data-lang="en" hidden>Import ChatGPT Memories</span></h1>
                    <p class="text-secondary"><span data-lang="es">ChatGPT ha aprendido sobre ti en cientos de conversaciones. ¡Usemos esa información!</span><span data-lang="en" hidden>ChatGPT has learned about you across hundreds of chats. Let's use that.</span></p>
                </div>
                
                <div class="card animate-fade-in-up mb-6">
                    <h4 class="mb-4"><span data-lang="es">Cómo obtener tus memorias:</span><span data-lang="en" hidden>How to get your memories:</span></h4>
                    <ol style="line-height: 2; color: var(--color-text-secondary);">
                        <li><span data-lang="es">Abre ChatGPT → Settings → Personalization</span><span data-lang="en" hidden>Open ChatGPT → Settings → Personalization</span></li>
                        <li><span data-lang="es">Click en "Manage Memory"</span><span data-lang="en" hidden>Click "Manage Memory"</span></li>
                        <li><span data-lang="es">Copia todas las memorias (o exporta si está disponible)</span><span data-lang="en" hidden>Copy all memories (or export if available)</span></li>
                        <li><span data-lang="es">Pégalas abajo</span><span data-lang="en" hidden>Paste them below</span></li>
                    </ol>
                </div>
                
                <div class="card animate-fade-in-up">
                    <textarea class="input textarea" id="memories-text" placeholder="Pega aquí tus memorias de ChatGPT..." data-placeholder-en="Paste your ChatGPT memories here..." style="min-height: 250px;"></textarea>
                    
                    <div class="flex gap-4 justify-center mt-6">
                        <button class="btn btn-secondary" id="back-onboarding"><span data-lang="es">← Volver</span><span data-lang="en" hidden>← Back</span></button>
                        <button class="btn btn-primary" id="analyze-memories"><span data-lang="es">Analizar memorias</span><span data-lang="en" hidden>Analyze memories</span></button>
                    </div>
                </div>
            </div >
        `);

        document.getElementById('back-onboarding').addEventListener('click', () => this.showOnboarding());
        document.getElementById('analyze-memories').addEventListener('click', () => {
            const field = document.getElementById('memories-text');
            const text = field.value;
            if (text.trim()) {
                this.parseMemories(text);
            } else {
                this.juiceError(field);
            }
        });
    }

    parseExistingPrompt(text) {
        // Parsing básico del prompt existente
        const data = {
            name: '',
            role: '',
            company: '',
            bio: '',
            industry: '',
            responsibilities: '',
            expertise: [],
            stack: [],
            communicationStyle: '',
            formality: 50,
            detailLevel: 50,
            language: 'Español',
            alwaysRules: [],
            neverRules: [],
            projects: [],
            customNotes: text
        };

        // Extraer nombre
        const nameMatch = text.match(/(?:nombre|name|soy|me llamo)[:\s]+([^\n,]+)/i);
        if (nameMatch) data.name = nameMatch[1].trim();

        // Extraer rol
        const roleMatch = text.match(/(?:rol|role|trabajo como|soy)[:\s]+([^\n,]+)/i);
        if (roleMatch) data.role = roleMatch[1].trim();

        // Guardar y continuar al wizard
        storage.save(data);
        this.showWizard();
    }

    parseMemories(text) {
        // Parsing de memorias de ChatGPT
        const data = {
            name: '',
            role: '',
            company: '',
            bio: '',
            industry: '',
            responsibilities: '',
            expertise: [],
            stack: [],
            communicationStyle: '',
            formality: 50,
            detailLevel: 50,
            language: 'Español',
            alwaysRules: [],
            neverRules: [],
            projects: [],
            customNotes: ''
        };

        // Las memorias de ChatGPT suelen tener formato "User prefers X" o "User's name is X"
        const lines = text.split('\n').filter(l => l.trim());

        lines.forEach(line => {
            const lower = line.toLowerCase();

            if (lower.includes('name is') || lower.includes('nombre es')) {
                const match = line.match(/(?:name is|nombre es)[:\s]+([^\n.]+)/i);
                if (match) data.name = match[1].trim();
            }

            if (lower.includes('works as') || lower.includes('trabaja como')) {
                const match = line.match(/(?:works as|trabaja como)[:\s]+([^\n.]+)/i);
                if (match) data.role = match[1].trim();
            }

            if (lower.includes('prefers') || lower.includes('prefiere')) {
                // Agregar a reglas
                data.alwaysRules.push(line.replace(/user\s+/i, '').trim());
            }
        });

        // Guardar y continuar
        storage.save(data);
        this.showWizard();
    }

    showComingSoon(feature) {
        this.paint(`
            <div class="coming-soon container text-center" style = "min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 40px 20px;" >
                <div class="animate-scale-in">
                    <h1 class="mb-4"><span data-lang="es">Importar desde ${feature}</span><span data-lang="en" hidden>Import from ${feature}</span></h1>
                    <p class="text-secondary mb-8"><span data-lang="es">Esta función estará disponible próximamente.</span><span data-lang="en" hidden>This feature will be available soon.</span></p>
                    <button class="btn btn-primary" id="back-onboarding"><span data-lang="es">← Elegir otra opción</span><span data-lang="en" hidden>← Pick another option</span></button>
                </div>
            </div >
        `);

        document.getElementById('back-onboarding').addEventListener('click', () => this.showOnboarding());
    }

    showLearnMore() {
        this.paint(`
            <div class="learn-more container" style = "max-width: 800px; min-height: 100vh; padding: 60px 20px;" >
                <button class="btn btn-secondary mb-8" id="back-landing"><span data-lang="es">← Volver</span><span data-lang="en" hidden>← Back</span></button>
                
                <article class="animate-fade-in-up">
                    <h1 class="mb-6"><span data-lang="es">¿Qué es un Master Prompt?</span><span data-lang="en" hidden>What is a Master Prompt?</span></h1>
                    
                    <p class="text-lg mb-6">
                        <span data-lang="es">Un <strong>Master Prompt</strong> es un documento que contiene toda la información que un AI necesita saber sobre ti para darte las mejores respuestas posibles.</span>
                        <span data-lang="en" hidden>A <strong>Master Prompt</strong> is a document with everything an AI needs to know about you to give you the best answers.</span>
                    </p>
                    
                    <h3 class="mb-4"><span data-lang="es">El problema</span><span data-lang="en" hidden>The problem</span></h3>
                    <p class="mb-6">
                        <span data-lang="es">Cada vez que abres un chat nuevo con ChatGPT, Claude u otro AI, tienes que explicar desde cero quién eres, qué haces, cómo te gusta recibir respuestas, etc. Es tedioso y pierdes tiempo valioso.</span>
                        <span data-lang="en" hidden>Every time you open a new chat with ChatGPT, Claude or another AI, you have to explain from scratch who you are, what you do, and how you like answers. It is tedious and you lose valuable time.</span>
                    </p>
                    
                    <h3 class="mb-4"><span data-lang="es">La solución</span><span data-lang="en" hidden>The solution</span></h3>
                    <p class="mb-6">
                        <span data-lang="es">Un Master Prompt es como tu "manual de usuario personal". Lo pegas al inicio de cada conversación (o lo configuras en Custom Instructions) y el AI ya sabe exactamente cómo ayudarte.</span>
                        <span data-lang="en" hidden>A Master Prompt is your personal user manual. Paste it at the start of each chat (or set it in Custom Instructions) and the AI already knows how to help you.</span>
                    </p>
                    
                    <h3 class="mb-4"><span data-lang="es">¿Qué incluye?</span><span data-lang="en" hidden>What is included?</span></h3>
                    <ul class="mb-6" style="line-height: 2;">
                        <li><span data-lang="es">Quién eres (nombre, rol, empresa)</span><span data-lang="en" hidden>Who you are (name, role, company)</span></li>
                        <li><span data-lang="es">Tu contexto profesional</span><span data-lang="en" hidden>Your professional context</span></li>
                        <li><span data-lang="es">Las herramientas que usas</span><span data-lang="en" hidden>The tools you use</span></li>
                        <li><span data-lang="es">Cómo te gusta recibir respuestas</span><span data-lang="en" hidden>How you like to receive answers</span></li>
                        <li><span data-lang="es">Reglas específicas (lo que siempre/nunca quieres)</span><span data-lang="en" hidden>Specific rules (what you always/never want)</span></li>
                        <li><span data-lang="es">Tus proyectos activos</span><span data-lang="en" hidden>Your active projects</span></li>
                    </ul>
                    
                    <div class="card" style="background: var(--brand-accent, #FF6B35); border: none; padding: 30px;">
                        <h3 class="mb-4" style="color: var(--brand-ink, #22211F);"><span data-lang="es">¿Listo para crear el tuyo?</span><span data-lang="en" hidden>Ready to create yours?</span></h3>
                        <button class="btn btn-lg jz-antic" id="start-wizard" type="button" data-jz="jz-tap" style="background: var(--brand-background, #0A0A0A); color: var(--brand-text-on-dark, #FFFFFF);">
                            <span data-lang="es">Crear mi Master Prompt</span><span data-lang="en" hidden>Create my Master Prompt</span>
                        </button>
                    </div>
                </article>
            </div >
        `);

        document.getElementById('back-landing').addEventListener('click', () => this.showLanding());
        document.getElementById('start-wizard').addEventListener('click', () => this.showOnboarding());
    }

    showWizard() {
        this.currentView = 'wizard';
        this.paint(`
            <div class="wizard-page" style = "min-height: 100vh; padding: 40px 20px;" >
                <div class="split-layout container-lg">
                    <div id="wizard-container"></div>
                    <div id="preview-container" class="preview-panel"></div>
                </div>
            </div >
        `);

        const wizardContainer = document.getElementById('wizard-container');
        const previewContainer = document.getElementById('preview-container');

        this.wizard = new WizardManager(
            wizardContainer,
            previewContainer,
            (data) => this.showExportOptions(data)
        );
    }

    showExportOptions(data) {
        this.currentView = 'export';
        const prompt = generateMasterPrompt(data);

        this.paint(`
            <div class="export-page container" style = "max-width: 800px; min-height: 100vh; padding: 60px 20px;" >
                <div class="text-center mb-12 animate-fade-in-up">
                    <h1 class="mb-4"><span data-lang="es">¡Tu Master Prompt está listo!</span><span data-lang="en" hidden>Your Master Prompt is ready!</span></h1>
                    <p class="text-secondary"><span data-lang="es">Elige cómo quieres exportarlo</span><span data-lang="en" hidden>Choose how you want to export it</span></p>
                </div>
                
                <div class="export-options" style="display: grid; gap: 16px; margin-bottom: 40px;">
                    <div class="card card-clickable jz-host animate-fade-in-up stagger-1" id="export-copy" data-jz="jz-success">
                        <div class="flex items-center gap-4">
                            <div>
                                <h4><span data-lang="es">Copiar al clipboard</span><span data-lang="en" hidden>Copy to clipboard</span></h4>
                                <p class="text-secondary mb-0"><span data-lang="es">Listo para pegar en cualquier AI</span><span data-lang="en" hidden>Ready to paste into any AI</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-2" id="export-md">
                        <div class="flex items-center gap-4">
                            <div>
                                <h4><span data-lang="es">Descargar Markdown</span><span data-lang="en" hidden>Download Markdown</span></h4>
                                <p class="text-secondary mb-0"><span data-lang="es">Archivo .md para GitHub, Notion, Obsidian</span><span data-lang="en" hidden>.md file for GitHub, Notion, Obsidian</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-3" id="export-pdf">
                        <div class="flex items-center gap-4">
                            <div>
                                <h4><span data-lang="es">Exportar a PDF</span><span data-lang="en" hidden>Export to PDF</span></h4>
                                <p class="text-secondary mb-0"><span data-lang="es">Con instrucciones de uso incluidas</span><span data-lang="en" hidden>With usage instructions included</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-4" id="export-chatgpt">
                        <div class="flex items-center gap-4">
                            <div>
                                <h4><span data-lang="es">Versión ChatGPT</span><span data-lang="en" hidden>ChatGPT version</span></h4>
                                <p class="text-secondary mb-0"><span data-lang="es">Optimizado para Custom Instructions</span><span data-lang="en" hidden>Optimized for Custom Instructions</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card card-clickable animate-fade-in-up stagger-5" id="export-github" style="border: 1px dashed var(--glass-border);">
                        <div class="flex items-center gap-4">
                            <div>
                                <h4><span data-lang="es">Sincronizar con GitHub</span><span data-lang="en" hidden>Sync with GitHub</span></h4>
                                <p class="text-secondary mb-0"><span data-lang="es">Versionado automático (próximamente)</span><span data-lang="en" hidden>Automatic versioning (coming soon)</span></p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="flex justify-center gap-4">
                    <button class="btn btn-secondary" id="back-wizard"><span data-lang="es">← Editar más</span><span data-lang="en" hidden>← Edit more</span></button>
                    <button class="btn btn-primary" id="new-prompt"><span data-lang="es">🆕 Crear otro</span><span data-lang="en" hidden>🆕 Create another</span></button>
                </div>
                
                <!--Toast -->
            <div id="toast" class="toast" style="display: none; position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--brand-accent, #FF6B35); color: var(--brand-ink, #22211F); padding: 16px 24px; border-radius: 12px; font-weight: 600;">
                <span data-lang="es">Copiado al clipboard</span><span data-lang="en" hidden>Copied to clipboard</span>
            </div>
            </div >
        `);

        // Event listeners
        document.getElementById('export-copy').addEventListener('click', async () => {
            const copyCard = document.getElementById('export-copy');
            await exportFunctions.copyToClipboard(prompt);
            this.juiceCopy(copyCard);
            this.showToast(getLang() === 'en' ? 'Copied to clipboard' : 'Copiado al clipboard');
        });

        document.getElementById('export-md').addEventListener('click', () => {
            exportFunctions.exportMarkdown(data);
            this.showToast(getLang() === 'en' ? 'Downloading file...' : 'Descargando archivo...');
        });

        document.getElementById('export-pdf').addEventListener('click', () => {
            exportFunctions.exportPDF(data);
        });

        document.getElementById('export-chatgpt').addEventListener('click', async () => {
            const chatgptVersion = generateMasterPrompt(data);
            await exportFunctions.copyToClipboard(chatgptVersion);
            this.juiceCopy(document.getElementById('export-chatgpt'));
            this.showToast(getLang() === 'en' ? 'ChatGPT version copied' : 'Versión ChatGPT copiada');
        });

        document.getElementById('export-github').addEventListener('click', () => {
            this.showComingSoon('GitHub');
        });

        document.getElementById('back-wizard').addEventListener('click', () => this.showWizard());
        document.getElementById('new-prompt').addEventListener('click', () => {
            storage.clear();
            this.showOnboarding();
        });
    }

    showToast(message) {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.style.display = 'block';
            setTimeout(() => {
                toast.classList.add('exit');
                setTimeout(() => {
                    toast.style.display = 'none';
                    toast.classList.remove('exit');
                }, 300);
            }, 2000);
        }
    }
}

// Iniciar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    window.mpbApp = new MPBApp();
});
