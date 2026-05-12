const CONFIG = {
    questions: [
        "那个让你突然觉得很渴的瞬间，你在看什么？",
        "回想一个你和他/她在同一空间，却没有说话的下午。有什么声音？",
        "如果不说我爱你，你会用房间里的哪件物品来形容你们的关联？",
        "描述一次毫无意义却让你记住的日常动作。",
        "昨天临睡前，窗外的路灯让你的房间变成了什么形状？"
    ],
    layouts: {
        vertical: {
            fontSize: 28,
            lineSpacing: 120, // Actually column spacing
            charSpacing: 48,
            textAlign: 'center',
            textBaseline: 'top'
        },
        horizontal: {
            fontSize: 30,
            lineHeight: 60,
            letterSpacing: 4,
            textAlign: 'center',
            textBaseline: 'middle'
        }
    }
};

const THEME_CONFIG = {
    midnight: {
        name: "迷幻的午夜时差",
        prompt: "【文字风格：零度叙事】：在都市疏离感中学习一种错位的节奏。特征是：用极度平庸的琐事代替浓烈的情感，句子之间要有‘跳跃感’和‘未说完的沉默’。严禁出现任何标志性标签词汇（如过期、罐头、0.01公分）。要把爱意藏进对天气、路灯或具体动作的精微记录里。",
        fontFamily: "'ZCOOL XiaoWei', serif",
        fragments: ["午夜雨伞", "加糖咖啡", "晃动街灯", "未接来电", "生锈钥匙", "旧车票", "融化冰块", "点燃的烟", "便利店冷气", "失眠的长椅"]
    },
    wheat: {
        name: "麦田里的烈日",
        prompt: "【文字风格：圣徒呼吸】：模仿一种炽热的、宏大的语言节奏。特征是：句子长短极度悬殊，充满强烈的‘神性’与‘孤注一掷’的献身感。严禁使用任何代表性的自然意象标签（如麦子、马匹、太阳）。要用祈使句制造出一种不可抗拒的撞击感，将用户提供的关键词视为某种‘图腾’或‘神迹’进行礼赞。文字要滚烫且具有神圣的悲剧美。",
        fontFamily: "'Ma Shan Zheng', cursive",
        fragments: ["奔跑的影子", "起伏的浪", "破碎的光", "无名河流", "明净海洋", "飞翔的影子", "黄昏风声", "干草垛", "烈火", "狂野生长"]
    },
    dream: {
        name: "分叉路径的梦境",
        prompt: "【文字风格：智性虚构】：模仿造物主般的精密思辨与嵌套逻辑。特征是：句子嵌套句子，逻辑互为因果。严禁使用任何描述性标签（如迷宫、镜子、图书馆、老虎）。语气要冷峻、博学且带有某种上帝视角。要求将用户提供的关键词，转化为关于‘时间倒流’、‘自我博弈’或‘虚构记忆’的哲学命题。文字要精准如手术刀。”",
        fontFamily: "'Noto Serif SC', serif",
        fragments: ["无限的回廊", "重叠的叙事", "时间的脚注", "虚构的百科", "重叠影子", "倒流的水", "旋转硬币", "幽暗长廊", "丢失记忆", "循环的注脚"]
    },
    earth: {
        name: "尘埃里的余晖",
        prompt: "【文字风格：尘埃里的余晖】：在厚重白描中融入极致冷静的细节。特征是：禁止使用任何带有‘优雅、繁复’色彩的修饰词，也绝不允许出现该作家的实物标签（如旗袍、珠宝、纽扣、针）。语气要在巨大的生存疲惫中，透出一丝微弱但刺人的观察力。文字要像大地的裂纹，看似平铺直叙，实则由于观察过于精准而带有一种荒凉美感。”",
        fontFamily: "'ZCOOL KuaiLe', cursive",
        fragments: ["粗糙手掌", "地里的盐", "长久沉默", "沉重呼吸", "眼角的皱纹", "干裂嘴唇", "温热的汗", "磨损布鞋", "旧蒲扇", "满身尘土"]
    },
};

class App {
    constructor() {
        this.currentView = 'input-page';
        
        // --- 核心安全加固：Safe LocalStorage 访问 ---
        const safeGet = (key, fallback) => {
            try { return localStorage.getItem(key) || fallback; } 
            catch (e) { console.warn(`Storage access blocked for ${key}`); return fallback; }
        };

        this.layoutMode = safeGet('poem_layout_mode', 'vertical');
        this.poemTone = safeGet('poem_tone', 'classical');
        this.poemLength = parseInt(safeGet('poem_length', '40'));
        this.apiKey = safeGet('deepseek_api_key', '');
        this.authorName = safeGet('poem_author_name', '');
        this.currentTheme = safeGet('poem_theme', 'midnight');
        this.sceneConfig = {
            brightness: parseFloat(safeGet('scene_brightness', '0.65')),
            rain: parseFloat(safeGet('scene_rain', '0.45')),
            theme: parseFloat(safeGet('bokeh_theme', '0.0'))
        };
        
        this.inputValue = '';
        this.isGenerating = false;
        
        // Element caching
        this.elements = {
            inputPage: document.getElementById('input-page'),
            poemPage: document.getElementById('poem-page'),
            questionText: document.getElementById('current-question'),
            letterInput: document.getElementById('letter-input'),
            charCount: document.getElementById('char-count'),
            fragmentsContainer: document.getElementById('fragments-container'),
            refreshTagsBtn: document.getElementById('refresh-tags-btn'),
            generateBtn: document.getElementById('generate-btn'),
            loadingText: document.getElementById('loading-text'),
            poemText: document.getElementById('poem-text'),
            saveBtn: document.getElementById('save-btn'),
            copyBtn: document.getElementById('copy-btn'),
            backBtn: document.getElementById('back-btn'),
            toast: document.getElementById('toast'),
            bgImg: document.getElementById('bgImg'),
            canvas: document.getElementById('poemCanvas'),
            settingsToggle: document.getElementById('settings-toggle'),
            settingsModal: document.getElementById('settings-modal'),
            apiKeyInput: document.getElementById('api-key-input'),
            saveSettingsBtn: document.getElementById('save-settings'),
            closeSettingsBtn: document.getElementById('close-settings'),
            lengthSlider: document.getElementById('length-slider'),
            lengthValue: document.getElementById('length-value'),
            segments: document.querySelectorAll('.segment'),
            imageModal: document.getElementById('image-modal'),
            previewImage: document.getElementById('preview-image'),
            closeImageModalBtn: document.getElementById('close-image-modal'),
            authorNameInput: document.getElementById('author-name-input'),
            poemSignature: document.getElementById('poem-signature'),
            requireTitleCb: document.getElementById('require-title-checkbox'),
            styleChips: document.querySelectorAll('.style-chip'),
            sceneToggle: document.getElementById('scene-toggle'),
            sceneDrawer: document.getElementById('scene-drawer'),
            closeSceneDrawer: document.getElementById('close-scene-drawer'),
            brightnessSlider: document.getElementById('brightness-slider'),
            brightnessValue: document.getElementById('brightness-value'),
            rainSlider: document.getElementById('rain-slider'),
            rainValue: document.getElementById('rain-value')
        };

        this.init();
    }

    init() {
        this.setRandomQuestion();
        this.renderFragments();
        this.syncSettingsUI();
        this.initScene();
        this.bindEvents();
    }
    
    async initScene() {
        if (!window.GlslCanvas) return;
        const canvas = document.getElementById('glcanvas');
        if (!canvas) return;
        
        // 核心修复：防止 WebGL 采用默认 300x150 分辨率导致雨滴被粗暴放大拉伸
        const resizeCanvas = () => {
            canvas.width = window.innerWidth * window.devicePixelRatio;
            canvas.height = window.innerHeight * window.devicePixelRatio;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        this.sandbox = new GlslCanvas(canvas);
        try {
            const fragString = `
            #ifdef GL_ES
            precision mediump float;
            #endif
            uniform vec2 u_resolution;
            uniform float u_time;
            uniform float u_brightness;
            uniform float u_rainAmount;
            uniform float u_bokehTheme;
            uniform sampler2D u_tex0;
            
            #define iResolution u_resolution
            #define iTime u_time
            #define S(a, b, t) smoothstep(a, b, t) 
            
            vec3 N13(float p) { 
               vec3 p3 = fract(vec3(p) * vec3(.1031,.11369,.13787)); 
               p3 += dot(p3, p3.yzx + 19.19); 
               return fract(vec3((p3.x + p3.y)*p3.z, (p3.x+p3.z)*p3.y, (p3.y+p3.z)*p3.x)); 
            } 
            
            float N(float t) { 
                return fract(sin(t*12345.564)*7658.76); 
            } 
            
            float Saw(float b, float t) { 
                return S(0., b, t)*S(1., b, t); 
            } 
            
            vec2 DropLayer2(vec2 uv, float t) { 
                vec2 UV = uv; 
                uv.y += t*0.75; 
                vec2 a = vec2(6., 1.); 
                vec2 grid = a*2.; 
                vec2 id = floor(uv*grid); 
                float colShift = N(id.x);  
                uv.y += colShift; 
                id = floor(uv*grid); 
                vec3 n = N13(id.x*35.2+id.y*2376.1); 
                vec2 st = fract(uv*grid)-vec2(.5, 0); 
                float x = n.x-.5; 
                float y = UV.y*20.; 
                float wiggle = sin(y+sin(y)); 
                x += wiggle*(.5-abs(x))*(n.z-.5); 
                x *= .7; 
                float ti = fract(t+n.z); 
                y = (Saw(.85, ti)-.5)*.9+.5; 
                vec2 p = vec2(x, y); 
                float d = length((st-p)*a.yx); 
                float mainDrop = S(.4, .0, d); 
                float r = sqrt(S(1., y, st.y)); 
                float cd = abs(st.x-x); 
                float trail = S(.23*r, .15*r*r, cd); 
                float trailFront = S(-.02, .02, st.y-y); 
                trail *= trailFront*r*r; 
                y = UV.y; 
                float trail2 = S(.2*r, .0, cd); 
                float droplets = max(0., (sin(y*(1.-y)*120.)-st.y))*trail2*trailFront*n.z; 
                y = fract(y*10.)+(st.y-.5); 
                float dd = length(st-vec2(x, y)); 
                droplets = S(.3, 0., dd); 
                float m = mainDrop+droplets*r*trailFront; 
                return vec2(m, trail); 
            } 
            
            float StaticDrops(vec2 uv, float t) { 
                uv *= 40.; 
                vec2 id = floor(uv); 
                uv = fract(uv)-.5; 
                vec3 n = N13(id.x*107.45+id.y*3543.654); 
                vec2 p = (n.xy-.5)*.7; 
                float d = length(uv-p); 
                float fade = Saw(.025, fract(t+n.z)); 
                float c = S(.3, 0., d)*fract(n.z*10.)*fade; 
                return c; 
            } 
            
            vec2 Drops(vec2 uv, float t, float l0, float l1, float l2) { 
                float s = StaticDrops(uv, t)*l0;  
                // Scale uv to make the sliding drops smaller and finer
                vec2 m1 = DropLayer2(uv * 1.5, t)*l1; 
                vec2 m2 = DropLayer2(uv * 2.5, t)*l2; 
                float c = s+m1.x+m2.x; 
                c = S(.3, 1., c); 
                return vec2(c, max(m1.y*l0, m2.y*l1)); 
            } 
            
            void main() { 
                vec2 fragCoord = gl_FragCoord.xy;
                vec2 uv = (fragCoord.xy-.5*iResolution.xy) / iResolution.y; 
                vec2 UV = fragCoord.xy/iResolution.xy; 
                
                float T = iTime; 
                float t = T*.2; 
                
                // Cap the rain amount to 50% of its maximum chaotic density
                float rain = u_rainAmount * 0.5; 
                float bright = (u_brightness == 0.0) ? 0.7 : u_brightness;
                
                float maxBlur = mix(3., 6., rain); 
                float minBlur = 2.; 
                
                float staticDrops = S(-.5, 1., rain)*2.; 
                float layer1 = S(.25, .75, rain); 
                float layer2 = S(.0, .5, rain); 
                vec2 c = Drops(uv, t, staticDrops, layer1, layer2); 
            
                // Light distortion for realism
                vec2 e = vec2(.001, 0.); 
                float cx = Drops(uv+e, t, staticDrops, layer1, layer2).x; 
                float cy = Drops(uv+e.yx, t, staticDrops, layer1, layer2).x; 
                vec2 n = vec2(cx-c.x, cy-c.x); // Normal of water drops
                
                float focus = mix(maxBlur-c.y, minBlur, S(.1, .2, c.x)); 
                
                // --- NEON CYBERPUNK BACKGROUND (Procedural Bokeh) ---
                // We use 'UV + n' so the raindrops perfectly refract these neon lights like glass lenses.
                vec2 p = UV + n; 
                
                vec3 bgCols, cyan, magenta, purple;
                if (u_bokehTheme < 0.5) {
                    // 0.0: Neon Cyberpunk
                    bgCols = vec3(0.02, 0.01, 0.05); 
                    cyan = vec3(0.0, 1.0, 0.8);
                    magenta = vec3(1.0, 0.0, 0.5);
                    purple = vec3(0.4, 0.0, 1.0);
                } else if (u_bokehTheme < 1.5) {
                    // 1.0: Misty Moss Forest (Subtle, Literary)
                    bgCols = vec3(0.005, 0.015, 0.01); 
                    cyan = vec3(0.2, 0.4, 0.1);      // Mossy/Sage
                    magenta = vec3(0.1, 0.25, 0.05);  // Deep Pine/Misty Green
                    purple = vec3(0.25, 0.3, 0.2);    // Foggy Sage Grey
                } else {
                    // 2.0: Deep Ocean Trench
                    bgCols = vec3(0.005, 0.01, 0.04); 
                    cyan = vec3(0.0, 0.4, 0.8);
                    magenta = vec3(0.0, 0.6, 0.7);
                    purple = vec3(0.05, 0.1, 0.5);
                }
                
                // Create out-of-focus glowing neon orbs/streaks (Bokeh effect)
                // glow = intensity / (distance^2 + soft_radius)
                float dist1 = length(p - vec2(0.2, 0.7 + sin(T*0.15)*0.1));
                float glow1 = 0.08 / (dist1*dist1 + 0.05); 
                
                float dist2 = length(p - vec2(0.8, 0.3 + cos(T*0.11)*0.15));
                float glow2 = 0.08 / (dist2*dist2 + 0.05);
                
                // A wide horizontal neon sweep like a distant neon sign
                float dist3 = length(vec2(p.x, p.y*3.0) - vec2(0.5 + sin(T*0.05)*0.4, 1.5));
                float glow3 = 0.15 / (dist3*dist3 + 0.08);
                
                vec3 col = bgCols;
                col += cyan * glow1;
                col += magenta * glow2;
                col += purple * glow3;
                
                // We no longer need an artificial dimming overlay, the neon lights are perfectly controlled in intensity.
                
                // Add soft post-processing color grading (cooler/bluer tint)
                t = (T+3.)*.5; 
                float colFade = sin(t*.2)*.5+.5; 
                col *= mix(vec3(1.), vec3(.6, .7, .9), colFade); 
                float fade = S(0., 10., T); 
                
                // Apply user global brightness slider (default is 0.7)
                col *= bright; 
                
                // Intense heavy vignette to darken the corners
                col *= 1.0 - (dot(UV-=.5, UV) * 1.5); 
                col *= fade; 
            
                // --- RESTORE 3D VOLUME AND SPHERICAL SHADING ---
                // We use the drop normal 'n' to calculate a directional light coming from top-left.
                // This gives each drop a physically accurate bright side and a shadowed side.
                vec2 lightDir = normalize(vec2(-1.0, 1.0)); 
                float diffuse = max(0.0, dot(n, lightDir)); 
                
                // Add crisp, metallic/water volume lighting (softened to prevent pure white washout)
                col += vec3(0.4, 0.6, 0.8) * diffuse * 1.2 * bright; 
                
                // Add a razor-sharp tiny white dot exactly at the highest peak of the water droplet
                float sharpGlint = S(0.85, 1.0, c.y); 
                col += vec3(1.0) * sharpGlint * 0.8 * bright; 
            
                gl_FragColor = vec4(col, 1.); 
            }
            `;
            this.sandbox.load(fragString);
            
            // Reapply current sliders immediately from sceneConfig (loaded in constructor)
            this.elements.brightnessValue.textContent = Math.round(this.sceneConfig.brightness * 100) + '%';
            this.elements.rainValue.textContent = Math.round(this.sceneConfig.rain * 100) + '%';
            
            if (this.elements.brightnessSlider) this.elements.brightnessSlider.value = this.sceneConfig.brightness;
            if (this.elements.rainSlider) this.elements.rainSlider.value = this.sceneConfig.rain;

            this.sandbox.setUniform('u_brightness', this.sceneConfig.brightness);
            this.sandbox.setUniform('u_rainAmount', this.sceneConfig.rain);
            this.sandbox.setUniform('u_bokehTheme', this.sceneConfig.theme);
            
            // Sync theme circles UI
            document.querySelectorAll('.theme-circle').forEach(btn => {
                if (parseFloat(btn.dataset.themeId) === theme) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
        } catch(err) {
            console.error('Failed to load shader:', err);
        }
    }

    syncSettingsUI() {
        // Sync segments (Direction & Tone)
        this.elements.segments.forEach(seg => {
            const type = seg.dataset.type;
            const val = seg.dataset.value;
            if (this[type] === val) {
                seg.classList.add('active');
            } else {
                seg.classList.remove('active');
            }
        });
        
        // Sync slider
        this.elements.lengthSlider.value = this.poemLength;
        this.elements.lengthValue.textContent = `${this.poemLength} 字`;
        
        this.updatePoemPageClass();
    }

    updatePoemPageClass() {
        this.elements.poemPage.classList.remove('is-vertical', 'is-horizontal');
        this.elements.poemPage.classList.add(`is-${this.layoutMode}`);
    }

    setRandomQuestion() {
        const randomIndex = Math.floor(Math.random() * CONFIG.questions.length);
        this.elements.questionText.textContent = CONFIG.questions[randomIndex];
    }

    renderFragments() {
        // UI fade effect
        this.elements.fragmentsContainer.style.opacity = '0.5';
        
        setTimeout(() => {
            this.elements.fragmentsContainer.innerHTML = '';
            
            const pool = THEME_CONFIG[this.currentTheme].fragments;
            
            // Fisher-Yates array shuffle for true randomness
            const shuffled = [...pool];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            
            const selected = shuffled.slice(0, 7);

            selected.forEach(text => {
                const btn = document.createElement('button');
                btn.className = 'fragment-item animate-in';
                btn.textContent = text;
                btn.addEventListener('click', () => this.addFragment(text));
                this.elements.fragmentsContainer.appendChild(btn);
            });
            
            this.elements.fragmentsContainer.style.opacity = '1';
        }, 150);
    }

    addFragment(text) {
        const val = this.elements.letterInput.value;
        const newVal = val + (val ? '，' : '') + text;
        this.elements.letterInput.value = newVal;
        this.onInput({ target: { value: newVal } });
        this.elements.letterInput.focus();
    }

    onInput(e) {
        this.inputValue = e.target.value;
        const length = this.inputValue.length;
        this.elements.charCount.textContent = length;
        
        if (length > 100) {
            this.elements.letterInput.value = this.inputValue.substring(0, 100);
            this.elements.charCount.textContent = 100;
        }
    }

    bindEvents() {
        this.elements.letterInput.addEventListener('input', (e) => this.onInput(e));
        this.elements.generateBtn.addEventListener('click', () => this.generatePoem());
        this.elements.saveBtn.addEventListener('click', () => this.exportImage());
        this.elements.copyBtn.addEventListener('click', () => this.copyText());
        this.elements.backBtn.addEventListener('click', () => this.switchView('input-page'));
        this.elements.closeImageModalBtn.addEventListener('click', () => this.elements.imageModal.classList.add('hidden'));

        this.elements.refreshTagsBtn.addEventListener('click', () => {
            this.renderFragments();
        });

        // Theme Style Chips Logic
        this.elements.styleChips.forEach(chip => {
            if (chip.dataset.style === this.currentTheme) {
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
            
            chip.addEventListener('click', (e) => {
                this.elements.styleChips.forEach(c => c.classList.remove('active'));
                const target = e.currentTarget;
                target.classList.add('active');
                
                this.currentTheme = target.dataset.style;
                localStorage.setItem('poem_theme', this.currentTheme);
                this.renderFragments();
                
                // Set typography preview variable on wrapper if needed
                document.documentElement.style.setProperty('--font-family-poem', THEME_CONFIG[this.currentTheme].fontFamily);
            });
        });
        
        // Ensure initial font matches
        document.documentElement.style.setProperty('--font-family-poem', THEME_CONFIG[this.currentTheme].fontFamily);

        // Settings Segments
        this.elements.segments.forEach(seg => {
            seg.addEventListener('click', () => {
                const type = seg.dataset.type;
                this[type] = seg.dataset.value;
                this.syncSettingsUI();
            });
        });

        // Slider listener
        this.elements.lengthSlider.addEventListener('input', (e) => {
            this.poemLength = e.target.value;
            this.elements.lengthValue.textContent = `${this.poemLength} 字`;
            localStorage.setItem('poem_length', this.poemLength); // 实时记忆，防止刷新丢失
        });
        
        // Scene Drawer Bindings
        this.elements.sceneToggle?.addEventListener('click', () => {
            this.elements.sceneDrawer.classList.remove('hidden');
            setTimeout(() => this.elements.sceneDrawer.classList.add('open'), 10);
        });
        this.elements.closeSceneDrawer?.addEventListener('click', () => {
            this.elements.sceneDrawer.classList.remove('open');
            setTimeout(() => this.elements.sceneDrawer.classList.add('hidden'), 400); // matches CSS left transition
        });
        
        this.elements.brightnessSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.elements.brightnessValue.textContent = Math.round(val * 100) + '%';
            if (this.sandbox) this.sandbox.setUniform('u_brightness', val);
            localStorage.setItem('scene_brightness', val);
        });
        
        this.elements.rainSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.elements.rainValue.textContent = Math.round(val * 100) + '%';
            if (this.sandbox) this.sandbox.setUniform('u_rainAmount', val);
            localStorage.setItem('scene_rain', val);
        });

        document.querySelectorAll('.theme-circle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.theme-circle').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                const themeId = parseFloat(btn.dataset.themeId);
                if (this.sandbox) this.sandbox.setUniform('u_bokehTheme', themeId);
                localStorage.setItem('bokeh_theme', btn.dataset.themeId);
            });
        });

        // Modal triggers
        this.elements.settingsToggle.addEventListener('click', () => {
            this.elements.apiKeyInput.value = this.apiKey;
            this.elements.authorNameInput.value = this.authorName;
            this.elements.settingsModal.classList.remove('hidden');
        });
        this.elements.closeSettingsBtn.addEventListener('click', () => this.elements.settingsModal.classList.add('hidden'));
        
        this.elements.saveSettingsBtn.addEventListener('click', () => {
            const key = this.elements.apiKeyInput.value.trim();
            const author = this.elements.authorNameInput.value.trim();

            if (!key && !this.apiKey) {
                this.showToast('请输入有效的 API Key');
                return;
            }
            
            if (key) this.apiKey = key;
            this.authorName = author;
            
            // --- 核心安全：所有设置仅存在本地 ---
            try {
                localStorage.setItem('deepseek_api_key', this.apiKey);
                localStorage.setItem('poem_author_name', this.authorName);
                localStorage.setItem('poem_layout_mode', this.layoutMode);
                localStorage.setItem('poem_tone', this.poemTone);
                localStorage.setItem('poem_length', this.poemLength);
            } catch (e) {
                console.error('Failed to save settings to localStorage');
            }
            
            this.elements.settingsModal.classList.add('hidden');
            this.showToast('设置已保存');
        });
    }

    switchView(viewId) {
        this.currentView = viewId;
        if (viewId === 'input-page') {
            this.elements.inputPage.classList.add('active', 'animate-in');
            this.elements.inputPage.classList.remove('hidden');
            this.elements.poemPage.classList.remove('active');
            this.elements.poemPage.classList.add('hidden');
            if (this.elements.bgImg) this.elements.bgImg.style.transform = 'scale(1.1)';
        } else {
            this.elements.inputPage.classList.remove('active');
            this.elements.inputPage.classList.add('hidden');
            this.elements.poemPage.classList.add('active', 'animate-in');
            this.elements.poemPage.classList.remove('hidden');
            this.updatePoemPageClass();
            if (this.elements.bgImg) this.elements.bgImg.style.transform = 'scale(1.2) rotate(2deg)';
        }
    }

    async generatePoem() {
        if (!this.apiKey) {
            this.showToast('请先点击设置 API Key');
            this.elements.settingsToggle.click();
            return;
        }

        if (!this.inputValue.trim()) {
            this.showToast('请先写下一点心意...');
            return;
        }

        this.elements.generateBtn.disabled = true;
        this.elements.generateBtn.textContent = '拣选字粒...';
        this.elements.loadingText.textContent = `正在为你拣选约 ${this.poemLength} 字的诗篇...`;
        this.elements.loadingText.classList.remove('hidden');

        try {
            // --- 智能 Prompt 引擎：根据设置动态生成指令 ---
            const toneMap = {
                classical: "智性沉思型：语言冷峻克制，用隐喻和物象构建思想空间，情感极度内敛甚至带有锋利感。",
                modern: "口语日常型：反抒情，用最朴素、琐碎的闲言碎语记录细节，制造跳跃的陌生化效果。"
            };
            
            const needsTitle = this.elements.requireTitleCb.checked;
            const titleInstruction = needsTitle 
                ? "【反推标题法则】：直接先开始写诗的正文。但在整首诗写完之后的最后一行，你必须根据你刚刚写下的这首诗，从中反推、提纯出一个如同先锋独立电影名字般的专属高级意象标题。在全诗最末尾用固定的格式输出：`[最终标题]：你的标题`（不要加书名号）。绝对不要在一开始就写标题！"
                : "直接输出诗的正文，不要说废话，不需要标题，不需要解释，不需要落款。";

            const currentThemeData = THEME_CONFIG[this.currentTheme] || THEME_CONFIG.midnight;
            
            const systemPrompt = `你是一位深谙文字美学的著名先锋诗人。
【核心最高原则】：用户提供的【关键词】是这首诗的生命之源，所有的意象、情节和情感都必须严格围绕这些关键词展开。严禁脱离关键词去堆砌诗人常用的词汇。

【终极禁令：严禁词汇标签】：
严禁搬用该作家的标志性意象词汇（如：过期、罐头、麦子、马匹、太阳、迷宫、镜子、旗袍等）。你必须通过【观察视角】、【句式结构】和【情感距离】来体现其神髓。
（注意：风格仅作为“滤镜”和“语法法则”存在。请用这种风格去‘处理’用户的关键词，而不是用风格定义的词汇去‘覆盖’关键词。）

【本次唯一指定风格】：
你这一次只能使用「${currentThemeData.name}」这一种风格，不得混入其他任何风格的句法习惯、情绪温度、叙事视角或修辞结构。
${currentThemeData.prompt}

【隐秘但绝对的核心要求：情书】：
这是非常重要的一点：无论你使用多么冷酷、狂放、粗粝或晦涩的风格，这首诗的本质必须是一封写给某人的“情书”！你必须在符合该作家文风的前提下，将所有的动作、凝视和意象，最终指向那个隐秘的“你”（爱人/思念的那个人）。可以晦涩，可以痛苦，可以留白，但字里行间必须有对“你”的情感羁绊。

【动态排版法则】：
${this.poemLength < 30 
    ? "- 必须一气呵成：由于篇幅极短，严禁分节，严禁使用空行，直接输出 2-4 行连续文字即可。" 
    : "- 结构化分段：自然切分为 2 到 3 个“诗节”。诗节之间必须留出一个“空行”。"}
- 句子长度：单句长度不受限，以意蕴完整为准，但总字数绝对不得超标。

【格式要求】：
${titleInstruction}`;

            const response = await fetch('https://api.deepseek.com/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: "deepseek-chat",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { 
                            role: "user", 
                            content: `【！！核心禁令：这首诗的中文总字数（含标点）必须锁定在 ${this.poemLength} 字左右！！】
【！！绝对优先级：宁可牺牲文采或逻辑，也必须保证字数不得超过 ${Math.round(this.poemLength * 1.15)} 字！！】

请根据以下关键词创作一首现代诗。
关键词：${this.inputValue}` 
                        }
                    ],
                    temperature: 0.8,
                    max_tokens: Math.round(this.poemLength * 2 + 50)  // 极致物理限流 1.5倍系数+Buffer
                })
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error.message || 'API 调用失败');

            let poem = data.choices[0].message.content.trim();
            
            // --- 从诗尾部反推解析并提取标题，然后挂载到头部 ---
            if (needsTitle) {
                const titleRegex = /\[最终标题\][：:](.*)/;
                const match = poem.match(titleRegex);
                if (match) {
                    const extractedTitle = match[1].trim();
                    // 将提取出的标题从尾部删除
                    poem = poem.replace(titleRegex, '').trim();
                    // 重新把标题作为第一行（带空行）拼接到开头
                    poem = `${extractedTitle}\n\n${poem}`;
                }
            }
            
            poem = poem.replace(/\n{2,}/g, '\n\n'); // 优化多余空行

            this.switchView('poem-page');
            this.typewriterEffect(poem);

        } catch (error) {
            console.error('Generation failed:', error);
            this.showToast('生成失败: ' + error.message);
        } finally {
            this.elements.generateBtn.disabled = false;
            this.elements.generateBtn.textContent = '凝成诗行';
            this.elements.loadingText.classList.add('hidden');
        }
    }

    typewriterEffect(content) {
        this.elements.poemText.textContent = '';
        this.elements.poemText.style.opacity = '1';
        this.elements.poemText.style.transform = 'scale(1)'; // Reset scale initially
        this.elements.poemSignature.style.opacity = '0'; // 每次落笔前隐藏印章

        let i = 0;
        const interval = setInterval(() => {
            if (i < content.length) {
                this.elements.poemText.textContent = content.substring(0, i + 1);
                i++;
                // 动态缩放 DOM 以防止溢出：每次打字后验证尺寸
                this.autoScaleDOMText();
            } else {
                clearInterval(interval);
                // 打字结束，浮现落款
                if (this.authorName) {
                    this.elements.poemSignature.textContent = `— ${this.authorName} —`;
                    setTimeout(() => {
                        this.elements.poemSignature.style.opacity = '1';
                    }, 500); // 延迟半秒更显意境
                }
            }
        }, 80);
    }

    autoScaleDOMText() {
        const textEl = this.elements.poemText;
        const container = document.querySelector('.typewriter-container');
        
        // Temporarily clear transform to get true scroll size
        textEl.style.transform = 'scale(1)';
        
        const tw = textEl.scrollWidth;
        const th = textEl.scrollHeight;
        
        // 可用空间（减去安全边距）
        const cw = container.clientWidth - 80; // 左右 40px padding
        const ch = container.clientHeight - 120; // 为天地留出白
        
        if (tw === 0 || th === 0) return;

        let scaleX = cw / tw;
        let scaleY = ch / th;
        
        // 只有当文字比容器大时才缩小，保持上下居中缩小
        let scale = Math.min(scaleX, Math.min(scaleY, 1)); 
        
        if (scale < 1) {
            textEl.style.transformOrigin = 'center center';
            textEl.style.transform = `scale(${scale})`;
        }
    }

    async exportImage() {
        this.showToast('正在启动终极渲染引擎...');
        
        try {
            await document.fonts.ready;
        } catch (e) {}

        const canvas = this.elements.canvas;
        const ctx = canvas.getContext('2d');
        const scale = 2; // 高清出图
        const width = 750;
        const height = 1000;
        
        canvas.width = width * scale;
        canvas.height = height * scale;
        
        // --- 方案二/方案一混编：终极原生渲染 ---
        // 彻底抛弃 html2canvas，避免全部的引擎底层拦截 Bug！
        
        ctx.scale(scale, scale);

        // 1. 无害铺底：手动绘制纸张底纹（代替外部图片，100%无污染）
        ctx.fillStyle = '#f6f3eb'; // 优雅的古风纸张暖色
        ctx.fillRect(0, 0, width, height);

        // 使用 Canvas 内置径向渐变，模拟灯光打在纸张中央的高级朦胧感
        const grad = ctx.createRadialGradient(width/2, height/2, 50, width/2, height/2, height * 0.8);
        grad.addColorStop(0, '#fefdfa'); // 中心最亮
        grad.addColorStop(1, '#ebe5d8'); // 边缘稍暗
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // 绘制一层复古内边框
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(142, 109, 94, 0.2)';
        ctx.strokeRect(50, 50, width - 100, height - 100);

        // 2. 绘制诗文
        const text = this.elements.poemText.textContent;
        this.drawPoemToCanvas(ctx, text, width, height);

        // 3. 生成展示图片（原生长按与点击下载双轨制）
        try {
            canvas.toBlob(async (blob) => {
                if (!blob) throw new Error("Canvas is empty");
                
                const blobUrl = URL.createObjectURL(blob);
                this.elements.previewImage.src = blobUrl;
                
                // 给图片增加点击交互：手机端提示长按，桌面端增加下载按钮
                this.elements.imageModal.classList.remove('hidden');
                this.showToast('生成成功');

                // 绑定下载按钮逻辑
                const downloadBtn = document.getElementById('download-image-btn');
                if (downloadBtn) {
                    downloadBtn.onclick = () => {
                        const a = document.createElement('a');
                        a.href = blobUrl;
                        a.download = `loveletter_${Date.now()}.png`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                    };
                }
            }, "image/png", 1.0);
        } catch (err) {
            console.error(err);
            alert("生成失败，请尝试直接手机截屏保存。");
        }
    }

    drawPoemToCanvas(ctx, text, cw, ch) {
        ctx.save();
        let baseLayout = CONFIG.layouts[this.layoutMode];
        
        // 智能自适应引擎
        const padding = { top: 120, right: 90, bottom: 120, left: 90 };
        const usableW = cw - padding.left - padding.right;
        const usableH = ch - padding.top - padding.bottom;
        
        // 核心：不再过滤掉空行，保留诗歌的分段美感
        let lines = text.split('\n');
        if (lines.length === 0) lines = [""];

        let scaleFactor = 1.0;
        let testLayout = { ...baseLayout };
        
        // 不断缩小直到能塞进画布
        while (scaleFactor > 0.4) {
            testLayout.fontSize = baseLayout.fontSize * scaleFactor;
            
            if (this.layoutMode === 'vertical') {
                testLayout.lineSpacing = baseLayout.lineSpacing * scaleFactor;
                testLayout.charSpacing = baseLayout.charSpacing * scaleFactor;
                let maxChars = Math.max(...lines.map(l => l.length));
                let tw = (lines.length - 1) * testLayout.lineSpacing + testLayout.fontSize;
                let th = (maxChars - 1) * testLayout.charSpacing + testLayout.fontSize;
                if (tw <= usableW && th <= usableH) break;
            } else {
                testLayout.lineHeight = baseLayout.lineHeight * scaleFactor;
                const tempFontName = THEME_CONFIG[this.currentTheme].fontFamily;
                ctx.font = `300 ${testLayout.fontSize}px ${tempFontName}`;
                let maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
                let th = lines.length * testLayout.lineHeight;
                if (maxW <= usableW && th <= usableH) break;
            }
            scaleFactor -= 0.05;
        }

        // 开始实际落笔
        ctx.fillStyle = '#3c3632'; // 深棕墨色
        const fontName = THEME_CONFIG[this.currentTheme].fontFamily;
        ctx.font = `300 ${testLayout.fontSize}px ${fontName}`;
        ctx.textAlign = testLayout.textAlign;
        ctx.textBaseline = testLayout.textBaseline;

        if (this.layoutMode === 'vertical') {
            const tw = (lines.length - 1) * testLayout.lineSpacing;
            const startX = (cw + tw) / 2;

            lines.forEach((line, colIndex) => {
                if (line.trim() === '') return; // 遇到空行只需跳过绘制，间距已由索引保留

                const x = startX - (colIndex * testLayout.lineSpacing);
                const chars = line.split('');
                const lh = (chars.length - 1) * testLayout.charSpacing;
                const startY = (ch - lh) / 2;

                chars.forEach((char, charIndex) => {
                    const y = startY + (charIndex * testLayout.charSpacing);
                    const isPunc = /[，。？！；：、]/.test(char);
                    if (isPunc) {
                        ctx.save();
                        // 标点符号补偿偏移，按比例缩小
                        ctx.translate(x + 5 * scaleFactor, y - 5 * scaleFactor);
                        ctx.fillText(char, 0, 0);
                        ctx.restore();
                    } else {
                        ctx.fillText(chars[charIndex], x, y);
                    }
                });
            });
        } else {
            const th = lines.length * testLayout.lineHeight;
            const startY = (ch - th) / 2 + testLayout.lineHeight / 2;

            lines.forEach((line, lineIndex) => {
                const y = startY + (lineIndex * testLayout.lineHeight);
                if (line.trim() !== '') {
                    ctx.fillText(line, cw / 2, y);
                }
            });
        }
        // 落款印章绘制
        if (this.authorName) {
            ctx.fillStyle = '#a84747'; // 朱砂红
            ctx.font = `300 ${testLayout.fontSize * 0.7}px "Noto Serif SC", serif`;
            let signature = `— ${this.authorName} —`;

            if (this.layoutMode === 'vertical') {
                // 竖排：左下角。必须避开左边框 (50px) 和底边框 (50px)
                // 确保 sigX 至少离边框有一定距离 (e.g. 90px)
                const sigX = Math.max(90, startX - (lines.length + 1) * testLayout.lineSpacing);
                const sigY = ch - 120; // 底部留出足够空间
                const sChars = signature.split('');
                sChars.forEach((c, i) => {
                    ctx.fillText(c, sigX, sigY - (sChars.length - 1 - i) * (testLayout.fontSize * 0.7 + 8));
                });
            } else {
                // 横排：右下角。必须避开右边框 (50px) 和底边框 (50px)
                ctx.textAlign = 'right';
                const sigX = cw - 100; // 离右边框 100px，很安全
                // 动态计算 Y：取最后一行底部与底边框的中间位置，或者固定底偏上
                const contentBottom = (ch - (lines.length * testLayout.lineHeight)) / 2 + (lines.length * testLayout.lineHeight);
                const sigY = Math.min(ch - 100, contentBottom + 60); 
                ctx.fillText(signature, sigX, sigY);
            }
        }

        ctx.restore();
    }


    copyText() {
        const text = this.elements.poemText.textContent;
        this.copyToClipboard(text);
    }

    // 终极兼容版复制逻辑
    copyToClipboard(str) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(str)
                .then(() => this.showToast('已复制文字'))
                .catch(() => this.fallbackCopyText(str));
        } else {
            this.fallbackCopyText(str);
        }
    }

    fallbackCopyText(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            this.showToast('已复制文字');
        } catch (err) {
            this.showToast('复制失败，请手动长按选择');
        }
        document.body.removeChild(textArea);
    }

    showToast(message) {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.classList.remove('hidden');
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.classList.add('hidden'), 300);
        }, 2000);
    }
}

window.addEventListener('DOMContentLoaded', () => { new App(); });
