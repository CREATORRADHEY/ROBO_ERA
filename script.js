document.addEventListener('DOMContentLoaded', () => {
    console.log('SYSTEM: DASHBOARD_ONLINE');

    const sections = document.querySelectorAll('.robot-section');
    const activeUnitDisplay = document.getElementById('active-unit');

    // Intersection Observer to detect active section
    const observerOptions = {
        threshold: 0.5 // Trigger when 50% of section is visible
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add active class for animations
                entry.target.classList.add('active');
                
                // Update Header Display
                const unitName = entry.target.getAttribute('data-unit');
                if(activeUnitDisplay) {
                    activeUnitDisplay.innerText = unitName;
                    
                    // Glitch effect on text change
                    activeUnitDisplay.style.textShadow = '2px 0 var(--neon-blue), -2px 0 var(--neon-purple)';
                    setTimeout(() => {
                        activeUnitDisplay.style.textShadow = 'none';
                    }, 200);
                }
            } else {
                // Optional: Remove active class to re-trigger animation when scrolling back
                // entry.target.classList.remove('active'); 
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });

    // Initial Glitch for Main Title
    // Initial Glitch for Main Title (Handle multiple)
    const glitchElements = document.querySelectorAll('.glitch');
    glitchElements.forEach(glitchElement => {
        const originalText = glitchElement.getAttribute('data-text');
        
        // Set fixed width to prevent jitter
        // glitchElement.style.width = `${glitchElement.offsetWidth}px`; // Can cause issues if hidden initially
        glitchElement.style.display = 'inline-block';
        
        glitchElement.addEventListener('mouseover', () => {
            let iterations = 0;
            const interval = setInterval(() => {
                glitchElement.innerText = originalText
                    .split('')
                    .map((letter, index) => {
                        if(index < iterations) return originalText[index];
                        return String.fromCharCode(65 + Math.floor(Math.random() * 26));
                    })
                    .join('');
                
                if(iterations >= originalText.length) clearInterval(interval);
                iterations += 1 / 3;
            }, 30);
        });
    });

    // --- Sound Manager (Web Audio API) ---
    class SoundManager {
        constructor() {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3; // Volume
            this.masterGain.connect(this.ctx.destination);
        }

        playTone(freq, type, duration, delay = 0) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
            
            gain.gain.setValueAtTime(0.1, this.ctx.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + delay + duration);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(this.ctx.currentTime + delay);
            osc.stop(this.ctx.currentTime + delay + duration);
        }

        playHover() {
            if(this.ctx.state === 'suspended') this.ctx.resume();
            this.playTone(800, 'sine', 0.05);
        }

        playClick() {
            if(this.ctx.state === 'suspended') this.ctx.resume();
            this.playTone(600, 'square', 0.1);
            this.playTone(300, 'square', 0.1, 0.05);
        }

        playOpenChat() {
            if(this.ctx.state === 'suspended') this.ctx.resume();
            // Sci-fi power up sound
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.frequency.setValueAtTime(200, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.3);
            
            gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.3);
        }

        playMessage() {
            if(this.ctx.state === 'suspended') this.ctx.resume();
            this.playTone(1200, 'sine', 0.1);
            this.playTone(1800, 'sine', 0.1, 0.1);
        }
    }

    const sfx = new SoundManager();

    // Attach sounds to elements
    document.querySelectorAll('button, .nav-link, .module-card').forEach(el => {
        el.addEventListener('mouseenter', () => sfx.playHover());
        el.addEventListener('click', () => sfx.playClick());
    });

    // --- Chat Interface Logic ---
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatClose = document.getElementById('chat-close');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

        const micBtn = document.getElementById('mic-btn');
        let recognition;

        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window) {
            recognition = new webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                micBtn.classList.add('listening');
                sfx.playHover(); // Use hover sound as "listening" cue
            };

            recognition.onend = () => {
                micBtn.classList.remove('listening');
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                chatInput.value = transcript;
                sfx.playClick();
                // Trigger send
                const enterEvent = new KeyboardEvent('keypress', { key: 'Enter' });
                chatInput.dispatchEvent(enterEvent);
            };
        } else {
            micBtn.style.display = 'none'; // Hide if not supported
        }

        if (micBtn && recognition) {
            micBtn.addEventListener('click', () => {
                recognition.start();
            });
        }

        chatToggle.addEventListener('click', () => {
            sfx.playOpenChat();
            chatWindow.classList.toggle('hidden');
            if(!chatWindow.classList.contains('hidden')) {
                chatInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            sfx.playClick();
            chatWindow.classList.add('hidden');
        });

        // Text to Speech Function
        function speakResponse(text) {
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(text);
                // Try to find a robotic voice
                const voices = window.speechSynthesis.getVoices();
                const robotVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
                if (robotVoice) utterance.voice = robotVoice;
                
                utterance.pitch = 0.8; // Lower pitch for robot effect
                utterance.rate = 1.1;  // Slightly faster
                window.speechSynthesis.speak(utterance);
            }
        }

        chatInput.addEventListener('keypress', async (e) => {
            if (e.key === 'Enter' && chatInput.value.trim() !== '') {
                sfx.playClick();
                const message = chatInput.value.trim();
                
                // --- Hacking Mode Trigger ---
                if (message === 'OVERRIDE_AUTH') {
                    document.body.classList.toggle('hacking-mode');
                    if (document.body.classList.contains('hacking-mode')) {
                        addMessage('SYSTEM: ROOT_ACCESS_GRANTED', 'system');
                        addMessage('WARNING: SECURITY_PROTOCOL_DISABLED', 'system');
                        sfx.playOpenChat(); // Play sound for effect
                    } else {
                        addMessage('SYSTEM: ROOT_ACCESS_REVOKED', 'system');
                    }
                    chatInput.value = '';
                    return; // Stop normal processing
                }
                // -----------------------------

                addMessage(message, 'user');
                chatInput.value = '';

                // Get Active Unit
                const activeUnit = document.getElementById('active-unit').innerText || 'MAIN_CORE';
                
                // Show loading
                const loadingId = addMessage('PROCESSING...', 'system');

                try {
                    const response = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            message: message,
                            unit_id: activeUnit
                        })
                    });
                    
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const data = await response.json();
                    
                    // Remove loading
                    const loadingMsg = document.getElementById(loadingId);
                    if(loadingMsg) loadingMsg.remove();

                    // Type out response
                    if (data.response) {
                        sfx.playMessage();
                        typeMessage(data.response, 'robot');
                        speakResponse(data.response); // Speak the response
                    } else {
                        addMessage('SYSTEM: NULL_RESPONSE', 'system');
                    }

                } catch (error) {
                    console.error('Chat Error:', error);
                    const loadingMsg = document.getElementById(loadingId);
                    if(loadingMsg) {
                        loadingMsg.innerText = '> ERROR: ' + error.message;
                        loadingMsg.style.color = 'red';
                    } else {
                        addMessage('ERROR: ' + error.message, 'system');
                    }
                }
            }
        });


    function addMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', type);
        msgDiv.id = 'msg-' + Date.now();
        msgDiv.innerHTML = type === 'user' ? `> ${text}` : `> ${text}`;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return msgDiv.id;
    }

    function typeMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', type);
        msgDiv.innerHTML = '> ';
        chatMessages.appendChild(msgDiv);
        
        let i = 0;
        const speed = 20; // ms per char
        
        function typeText() {
            if (i < text.length) {
                msgDiv.innerHTML += text.charAt(i);
                i++;
                chatMessages.scrollTop = chatMessages.scrollHeight;
                setTimeout(typeText, speed);
            }
        }
        typeText();
    }


    // --- Cinematic Boot Sequence ---
    const bootScreen = document.getElementById('boot-screen');
    const bootLog = document.getElementById('boot-log');
    
    const bootLines = [
        "INITIALIZING KERNEL...",
        "LOADING DRIVERS: [GPU] [AUDIO] [NEURAL_NET]",
        "CHECKING MEMORY INTEGRITY... OK",
        "ESTABLISHING SECURE CONNECTION...",
        "AUTHENTICATING USER...",
        "ACCESS GRANTED.",
        "WELCOME TO NEXUS ROBOTICS."
    ];

    async function runBootSequence(force = false) {
        if (!bootScreen || !bootLog) return;

        // Check if already booted in this session
        if (!force && sessionStorage.getItem('booted')) {
            bootScreen.style.display = 'none';
            return;
        }

        // Reset for re-run
        bootScreen.style.display = 'flex';
        bootScreen.classList.remove('fade-out');
        bootLog.innerHTML = ''; // Clear previous logs

        for (const line of bootLines) {
            const lineDiv = document.createElement('div');
            lineDiv.classList.add('boot-line');
            bootLog.appendChild(lineDiv);
            
            // Typewriter effect for each line
            for (let i = 0; i < line.length; i++) {
                lineDiv.textContent += line[i];
                await new Promise(r => setTimeout(r, Math.random() * 10 + 5)); // Avg 10ms per char
                // sfx.playClick(); // Too many clicks might lag
            }
            sfx.playClick(); // One click per line
            
            await new Promise(r => setTimeout(r, 100)); // 100ms pause between lines
        }

        // Flash and Fade Out
        await new Promise(r => setTimeout(r, 200));
        sfx.playOpenChat(); // Power up sound
        bootScreen.classList.add('fade-out');
        
        sessionStorage.setItem('booted', 'true');
        
        setTimeout(() => {
            bootScreen.style.display = 'none';
        }, 1000);
    }

    // Start Boot Sequence
    runBootSequence();

    // Reboot Button
    const rebootBtn = document.getElementById('reboot-btn');
    if(rebootBtn) {
        rebootBtn.addEventListener('click', () => {
            runBootSequence(true); // Force run
        });
    }

    // --- Global Voice Control (Jarvis Mode) ---
    const globalVoiceToggle = document.getElementById('global-voice-toggle');
    const voiceStatusSpan = document.getElementById('voice-status');
    let globalRecognition;
    let isVoiceActive = false;

    if ('webkitSpeechRecognition' in window && globalVoiceToggle) {
        globalRecognition = new webkitSpeechRecognition();
        globalRecognition.continuous = true; // Keep listening
        globalRecognition.interimResults = false;
        globalRecognition.lang = 'en-US';

        globalRecognition.onstart = () => {
            console.log('Global Voice: Listening...');
        };

        globalRecognition.onend = () => {
            // Auto-restart if active
            if (isVoiceActive) {
                console.log('Global Voice: Restarting...');
                globalRecognition.start();
            }
        };

        globalRecognition.onresult = async (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
            console.log('Voice Command:', transcript);
            sfx.playClick(); // Acknowledge hearing

            // --- Command Processing ---
            
            // 1. Status Report
            if (transcript.includes('status report') || transcript.includes('system status')) {
                const cpu = Math.floor(Math.random() * 50) + 30;
                const pwr = Math.floor(Math.random() * 10) + 90;
                const report = `System nominal. CPU temperature at ${cpu} degrees. Power levels at ${pwr} percent. All systems functioning within normal parameters.`;
                speakResponse(report);
                return;
            }

            // 2. Open Chat
            if (transcript.includes('open chat') || transcript.includes('open terminal')) {
                if (chatWindow.classList.contains('hidden')) {
                    sfx.playOpenChat();
                    chatWindow.classList.remove('hidden');
                    chatInput.focus();
                    speakResponse("Terminal accessed.");
                } else {
                    speakResponse("Terminal is already open.");
                }
                return;
            }

            // 3. Close Chat
            if (transcript.includes('close chat') || transcript.includes('close terminal')) {
                 if (!chatWindow.classList.contains('hidden')) {
                    sfx.playClick();
                    chatWindow.classList.add('hidden');
                    speakResponse("Terminal closed.");
                }
                return;
            }

             // 4. Hacking Mode
            if (transcript.includes('override auth') || transcript.includes('system breach')) {
                 document.body.classList.add('hacking-mode');
                 sfx.playOpenChat();
                 speakResponse("Warning. Security protocols disabled. Root access granted.");
                 return;
            }
             
             if (transcript.includes('restore system') || transcript.includes('cancel override')) {
                 document.body.classList.remove('hacking-mode');
                 speakResponse("System restored. Security protocols re-engaged.");
                 return;
            }

            // 5. General AI Query (Send to Backend)
            // Only process if it sounds like a question or command addressed to the bot
            if (transcript.length > 5) {
                // Visual cue
                const loadingId = addMessage('VOICE_INPUT: ' + transcript, 'user');
                
                try {
                    const activeUnit = document.getElementById('active-unit').innerText || 'MAIN_CORE';
                    const response = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            message: transcript,
                            unit_id: activeUnit
                        })
                    });
                    
                    const data = await response.json();
                    if (data.response) {
                        // Remove loading msg if chat is open, or just speak
                        const loadingMsg = document.getElementById(loadingId);
                        if(loadingMsg) loadingMsg.remove();
                        
                        if (!chatWindow.classList.contains('hidden')) {
                             typeMessage(data.response, 'robot');
                        }
                        speakResponse(data.response);
                    }
                } catch (e) {
                    console.error(e);
                    speakResponse("Error communicating with the mainframe.");
                }
            }
        };

        globalVoiceToggle.addEventListener('click', () => {
            isVoiceActive = !isVoiceActive;
            if (isVoiceActive) {
                globalVoiceToggle.classList.add('active');
                voiceStatusSpan.innerText = 'LISTENING';
                voiceStatusSpan.style.color = '#0f0';
                globalRecognition.start();
                sfx.playOpenChat();
                speakResponse("Voice systems online. Awaiting orders.");
            } else {
                globalVoiceToggle.classList.remove('active');
                voiceStatusSpan.innerText = 'OFF';
                voiceStatusSpan.style.color = 'inherit';
                globalRecognition.stop();
                sfx.playClick();
            }
        });

    } else {
        if(globalVoiceToggle) globalVoiceToggle.style.display = 'none';
    }

});
