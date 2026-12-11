document.addEventListener('DOMContentLoaded', () => {
    initScrollStory();
    initScrollReveal();
    initJoyScrapbookCarousel();
    fetchRecentActivity();
    fetchLatestCelebration();
    // Current Year for Footer
    document.getElementById('year').textContent = new Date().getFullYear();

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Toggle icon
            const icon = menuToggle.querySelector('.material-symbols-rounded');
            if (navLinks.classList.contains('active')) {
                icon.textContent = 'close';
            } else {
                icon.textContent = 'menu';
            }
        });
    }

    // Smooth Scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            navLinks.classList.remove('active'); // Close mobile menu if open
            if (menuToggle) {
                const icon = menuToggle.querySelector('.material-symbols-rounded');
                if (icon) icon.textContent = 'menu';
            }

            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                if (targetElement.classList.contains('story-anchor')) {
                    const jumpIndex = Number(targetElement.dataset.stopJump ?? 0);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    if (window.__storyController) {
                        window.__storyController.goToStop(jumpIndex);
                    }
                    return;
                }
                // Leaving the video stage for a lower section (#admissions, #parents, etc.)
                if (window.__storyController) {
                    window.__storyController.completeForPageScroll();
                }
                const headerOffset = 80; // Adjust for sticky header
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // Simple sticky header effect (add shadow on scroll)
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }
    });

    // Simple Testimonial Slider logic (if multiple testimonials added)
    // For now we just have one, but this structure allows for rotation.
    const testimonials = [
        {
            text: `"Rainbow Preschool is the best decision we made for our daughter. She loves her teachers, and we love the secure environment."`,
            author: "- Sarah M. (Nursery)"
        },
        {
            text: `"The progress my son has made in just 6 months is amazing. The play-way method really works wonders!"`,
            author: "- Rahul K. (LKG)"
        },
        {
            text: `"Wonderful staff, excellent hygiene, and my child comes home smiling every day. Highly recommended."`,
            author: "- Priya D. (Playgroup)"
        }
    ];

    let currentTestimonial = 0;
    const quoteEl = document.querySelector('.testimonial-content .quote');
    const authorEl = document.querySelector('.testimonial-content .parent-name');

    if (quoteEl && authorEl) {
        setInterval(() => {
            currentTestimonial = (currentTestimonial + 1) % testimonials.length;

            // Fade out
            quoteEl.style.opacity = '0';
            authorEl.style.opacity = '0';

            setTimeout(() => {
                quoteEl.textContent = testimonials[currentTestimonial].text;
                authorEl.textContent = testimonials[currentTestimonial].author;

                // Fade in
                quoteEl.style.transition = 'opacity 0.5s';
                authorEl.style.transition = 'opacity 0.5s';
                quoteEl.style.opacity = '1';
                authorEl.style.opacity = '1';
            }, 500); // Wait for fade out

        }, 5000); // Change every 5 seconds
    }

    // Inquiry Form Submission Logic
    const inquiryForm = document.getElementById('inquiry-form');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = inquiryForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const payload = {
                parentName: document.getElementById('parentName').value.trim(),
                childAge: Number(document.getElementById('childAge').value),
                phone: document.getElementById('phone').value.trim()
            };

            try {
                const response = await fetch('/api/enquiries', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData.error || 'Failed to send inquiry');
                }

                alert('Thank you! Your inquiry has been sent successfully. We will get back to you soon.');
                inquiryForm.reset();
            } catch (error) {
                console.error(error);
                alert(`Oops! There was a problem sending your inquiry: ${error.message}\nPlease try again or call us directly.`);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Smooth scroll-reveal observer for lower sections
function initScrollReveal() {
    const targets = Array.from(document.querySelectorAll('.reveal-up'));
    if (targets.length === 0) return;

    if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el) => observer.observe(el));
}

function renderCuratedActivitiesFallback(container) {
    if (!container) return;
    container.innerHTML = `
        <div class="ed-curated-activities">
            <article class="ed-curated-card">
                <div class="ed-curated-img">
                    <img src="assets/images/1.webp" alt="Creative Arts & Craft Showcase" loading="lazy">
                </div>
                <div class="ed-curated-body">
                    <span class="vision-badge badge-pink">Creative Studio</span>
                    <h4>Little Artists &amp; Craft Week</h4>
                    <p>Hands-on finger painting, clay modelling, and colourful collage explorations building fine-motor confidence.</p>
                </div>
            </article>
            <article class="ed-curated-card">
                <div class="ed-curated-img">
                    <img src="assets/images/5.webp" alt="Show and Tell Storytelling" loading="lazy">
                </div>
                <div class="ed-curated-body">
                    <span class="vision-badge badge-blue">Voice &amp; Expression</span>
                    <h4>Show-and-Tell &amp; Rhyme Recital</h4>
                    <p>Encouraging expressive vocabulary, stage confidence, and joyful listening among young peers.</p>
                </div>
            </article>
            <article class="ed-curated-card">
                <div class="ed-curated-img">
                    <img src="assets/images/12.webp" alt="Montessori Sensory Discovery" loading="lazy">
                </div>
                <div class="ed-curated-body">
                    <span class="vision-badge badge-green">Montessori Lab</span>
                    <h4>Puzzle, Math &amp; Sensory Challenge</h4>
                    <p>Playful problem-solving, pattern sorting, and collaborative discovery across every age group.</p>
                </div>
            </article>
        </div>
    `;
}

function spawnCheerConfetti(x, y) {
    const emojis = ['⭐', '✨', '🎉', '🏆', '🌈', '👏'];
    for (let i = 0; i < 10; i++) {
        const span = document.createElement('span');
        span.className = 'cheer-particle';
        span.textContent = emojis[i % emojis.length];
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
        const dist = 42 + Math.random() * 48;
        span.style.left = `${x - 8}px`;
        span.style.top = `${y - 8}px`;
        span.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        span.style.setProperty('--ty', `${(Math.sin(angle) * dist - 22).toFixed(1)}px`);
        span.style.setProperty('--rot', `${((Math.random() - 0.5) * 90).toFixed(0)}deg`);
        document.body.appendChild(span);
        setTimeout(() => span.remove(), 780);
    }
}

// Fetch featured/recent activities for the homepage (compact playful Star Boards + filter pills)
async function fetchRecentActivity() {
    const section = document.getElementById('recent-activity-section');
    const container = document.getElementById('featuredActivitiesContainer');
    const filterBar = document.getElementById('activityFilterBar');
    if (section) section.style.display = 'block';
    if (!container) return;

    try {
        let activities = [];
        const response = await fetch('/api/activities/featured');
        if (response.ok) {
            activities = await response.json();
        }

        if (!Array.isArray(activities) || activities.length === 0) {
            const allRes = await fetch('/api/activities');
            if (allRes.ok) {
                const allList = await allRes.json();
                if (Array.isArray(allList) && allList.length > 0) {
                    activities = allList.slice(0, 3);
                }
            }
        }

        if (Array.isArray(activities) && activities.length > 0) {
            container.innerHTML = '';
            const boardIcons = ['🎨', '🖍️', '🌟', '🧩', '🎵'];

            // Interactive class filter pills when 2+ activities exist
            if (filterBar && activities.length > 1) {
                let pillsHtml = `<button type="button" class="act-filter-pill is-active" data-filter-act="all">✨ All Star Boards</button>`;
                activities.forEach((act, idx) => {
                    const icon = boardIcons[idx % boardIcons.length];
                    pillsHtml += `<button type="button" class="act-filter-pill" data-filter-act="activity-${act._id}">${icon} ${escapeHtml(act.activityName)}</button>`;
                });
                filterBar.innerHTML = pillsHtml;
                filterBar.style.display = 'flex';

                filterBar.querySelectorAll('.act-filter-pill').forEach((pill) => {
                    pill.addEventListener('click', () => {
                        filterBar.querySelectorAll('.act-filter-pill').forEach((p) => p.classList.remove('is-active'));
                        pill.classList.add('is-active');
                        const targetId = pill.dataset.filterAct;
                        container.querySelectorAll('.star-board-card').forEach((board) => {
                            board.classList.toggle('is-hidden-board', targetId !== 'all' && board.id !== targetId);
                        });
                    });
                });
            } else if (filterBar) {
                filterBar.style.display = 'none';
            }

            activities.forEach((activity, bIdx) => {
                const dateObj = new Date(activity.date);
                const dateStr = !isNaN(dateObj)
                    ? dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                    : 'Campus Star';
                const boardEmoji = boardIcons[bIdx % boardIcons.length];

                let winnersHtml = '';
                (activity.winners || []).forEach((winner) => {
                    const photoSrc = winner.studentPhoto || 'assets/images/Rainbow Preschool Logo.webp';
                    const rawPlace = String(winner.place || '').toLowerCase();
                    let rankClass = 'rank-bronze';
                    let medalEmoji = '🥉';
                    let crownHtml = '';

                    if (rawPlace.includes('1') || rawPlace.includes('first')) {
                        rankClass = 'rank-gold';
                        medalEmoji = '🥇';
                        crownHtml = `<span class="star-crown" aria-hidden="true">👑</span>`;
                    } else if (rawPlace.includes('2') || rawPlace.includes('second')) {
                        rankClass = 'rank-silver';
                        medalEmoji = '🥈';
                    }

                    winnersHtml += `
                        <div class="star-winner-item ${rankClass}"
                             data-winner-photo="${photoSrc}"
                             data-winner-name="${escapeHtml(winner.studentName)}"
                             data-winner-award="${medalEmoji} ${escapeHtml(winner.place)} Place · ${escapeHtml(activity.activityName)}"
                             title="Click to cheer &amp; zoom ${escapeHtml(winner.studentName)}">
                            ${crownHtml}
                            <span class="star-sparkle sp-left" aria-hidden="true">✦</span>
                            <span class="star-sparkle sp-right" aria-hidden="true">★</span>
                            <div class="star-avatar-ring">
                                <img src="${photoSrc}" alt="${escapeHtml(winner.studentName)}" loading="lazy">
                            </div>
                            <span class="star-rank-pill">${medalEmoji} ${escapeHtml(winner.place)}</span>
                            <h5 class="star-student-name">${escapeHtml(winner.studentName)}</h5>
                        </div>
                    `;
                });

                container.innerHTML += `
                    <article id="activity-${activity._id}" class="star-board-card board-theme-${bIdx % 3}">
                        <header class="star-board-head">
                            <div class="star-board-title-wrap">
                                <span class="star-board-emoji" aria-hidden="true">${boardEmoji}</span>
                                <h3 class="star-board-title">${escapeHtml(activity.activityName)}</h3>
                            </div>
                            <span class="star-board-date">${dateStr}</span>
                        </header>
                        <div class="star-winners-row">
                            ${winnersHtml}
                        </div>
                    </article>
                `;
            });

            // Click any winner -> burst cheer confetti + open full portrait in lightbox
            container.querySelectorAll('.star-winner-item').forEach((item) => {
                item.addEventListener('click', (e) => {
                    spawnCheerConfetti(e.clientX, e.clientY);
                    if (window.__openCustomLightbox) {
                        window.__openCustomLightbox(
                            item.dataset.winnerPhoto,
                            item.dataset.winnerName,
                            item.dataset.winnerAward
                        );
                    }
                });
            });

            if (window.location.hash) {
                const targetElement = document.querySelector(window.location.hash);
                if (targetElement) {
                    setTimeout(() => {
                        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 200);
                }
            }
        } else {
            renderCuratedActivitiesFallback(container);
        }
    } catch (err) {
        console.error('Error fetching recent activities:', err);
        renderCuratedActivitiesFallback(container);
    }
}

function renderCuratedCelebrationFallback() {
    const titleEl = document.getElementById('celebTitle');
    const descEl = document.getElementById('celebDesc');
    const carousel = document.getElementById('celebCarousel');

    if (titleEl) titleEl.textContent = 'Festivals, Theme Days & Cultural Joy';
    if (descEl) {
        descEl.textContent = 'At Rainbow Preschool, every season brings vibrant celebrations—from Colour Days, Cultural Festivals, and Grandparents Day to Annual Sports and Dress-Up Parades—nurturing confidence, gratitude, and togetherness in every child.';
    }
    if (carousel) {
        const fallbackPhotos = [
            'assets/images/16.webp',
            'assets/images/19.webp',
            'assets/images/21.webp',
            'assets/images/22.webp'
        ];
        carousel.innerHTML = fallbackPhotos
            .map((src, i) => `<img src="${src}" alt="Rainbow Preschool Celebration ${i + 1}" loading="lazy">`)
            .join('');
        setTimeout(() => {
            carousel.dispatchEvent(new Event('scroll'));
            window.dispatchEvent(new Event('resize'));
        }, 250);
    }
}

async function fetchLatestCelebration() {
    const section = document.getElementById('celebrations');
    if (section) section.style.display = 'block';

    try {
        let celeb = null;
        const res = await fetch('/api/celebrations/latest');
        if (res.ok) {
            celeb = await res.json();
        } else {
            const listRes = await fetch('/api/celebrations');
            if (listRes.ok) {
                const list = await listRes.json();
                if (Array.isArray(list) && list.length > 0) {
                    celeb = list[0];
                }
            }
        }

        if (!celeb || !celeb.name) {
            renderCuratedCelebrationFallback();
            return;
        }

        const titleEl = document.getElementById('celebTitle');
        const descEl = document.getElementById('celebDesc');
        const carousel = document.getElementById('celebCarousel');

        if (titleEl) titleEl.textContent = celeb.name;
        if (descEl) descEl.textContent = celeb.about;

        if (carousel && celeb.photos && celeb.photos.length > 0) {
            carousel.innerHTML = '';
            celeb.photos.forEach((photoUrl, index) => {
                const img = document.createElement('img');
                img.src = photoUrl;
                img.alt = `${celeb.name} photo ${index + 1}`;
                img.loading = 'lazy';
                carousel.appendChild(img);
            });

            setTimeout(() => {
                carousel.dispatchEvent(new Event('scroll'));
                window.dispatchEvent(new Event('resize'));
            }, 300);
        } else {
            renderCuratedCelebrationFallback();
        }

        initCelebScrollIndicators();
    } catch (err) {
        console.error('Error fetching latest celebration:', err);
        renderCuratedCelebrationFallback();
    }
}

function initCelebScrollIndicators() {
    const desc = document.getElementById('celebDesc');
    const upArrow = document.getElementById('celebScrollUp');
    const downArrow = document.getElementById('celebScrollDown');

    if (!desc || !upArrow || !downArrow) return;

    function checkScroll() {
        const canScroll = desc.scrollHeight > desc.clientHeight;
        if (!canScroll) {
            upArrow.style.display = 'none';
            downArrow.style.display = 'none';
            return;
        }

        // Show up arrow if we have scrolled down a bit
        if (desc.scrollTop > 10) {
            upArrow.style.display = 'flex';
        } else {
            upArrow.style.display = 'none';
        }

        // Show down arrow if we are not at the bottom
        const isAtBottom = Math.ceil(desc.scrollTop + desc.clientHeight) >= desc.scrollHeight - 5;
        if (!isAtBottom) {
            downArrow.style.display = 'flex';
        } else {
            downArrow.style.display = 'none';
        }
    }

    desc.addEventListener('scroll', checkScroll);

    // Check when DOM reflows or container sizes change
    if (window.ResizeObserver) {
        new ResizeObserver(checkScroll).observe(desc);
    }
    window.addEventListener('resize', checkScroll);

    // Initial check
    setTimeout(checkScroll, 300);
}

// Utility to escape HTML and prevent XSS
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Step-Triggered Cinematic Video Story (Welcome -> Why Us -> About -> Playgroup -> Nursery -> LKG -> UKG -> Daily Life)
function initScrollStory() {
    const story = document.getElementById('scroll-story');
    const video = document.getElementById('scrollStoryVideo');
    const beats = Array.from(document.querySelectorAll('.story-beat'));
    const dots = Array.from(document.querySelectorAll('.story-dot'));
    const progSteps = Array.from(document.querySelectorAll('.prog-step'));
    const programsStageBar = document.getElementById('programsStageBar');
    const progressFill = document.getElementById('storyProgressFill');
    const promptPill = document.getElementById('scrollPromptPill');
    const promptText = document.getElementById('scrollPromptText');
    const nextStopButtons = Array.from(document.querySelectorAll('.js-next-stop'));
    const stopJumpButtons = Array.from(document.querySelectorAll('[data-stop-btn]'));

    if (!story || !video || beats.length === 0) return;

    video.muted = true;
    video.playsInline = true;

    const STOPS = [
        { index: 0, time: 0.05, label: 'Welcome', prompt: 'Scroll to continue · <strong>Why Choose Us</strong>', rate: 1.50 },
        { index: 1, time: 4.45, label: 'Why Us', prompt: 'Scroll to continue · <strong>About Us</strong>', rate: 1.95 },
        { index: 2, time: 7.65, label: 'About', prompt: 'Scroll to continue · <strong>Playgroup</strong>', rate: 1.70 },
        { index: 3, time: 9.35, label: 'Playgroup', prompt: 'Scroll to continue · <strong>Nursery</strong>', rate: 1.30 },
        { index: 4, time: 10.30, label: 'Nursery', prompt: 'Scroll to continue · <strong>LKG</strong>', rate: 1.12 },
        { index: 5, time: 11.30, label: 'LKG', prompt: 'Scroll to continue · <strong>UKG</strong>', rate: 1.12 },
        { index: 6, time: 12.20, label: 'UKG', prompt: 'Scroll to continue · <strong>Daily Life</strong>', rate: 1.12 },
        { index: 7, time: 14.80, label: 'Daily Life', prompt: 'Scroll down · <strong>Explore Campus</strong>', rate: 1.55 }
    ];

    let videoDuration = 15.0;
    const startAtTop = window.scrollY <= 30;
    let currentStop = startAtTop ? 0 : STOPS.length - 1;
    let isStoryLocked = false;
    let isTransitioning = false;
    let rafId = null;
    let promptTimer = null;
    let cooldownUntil = 0;

    // Trackpad gesture accumulator & inertia-tail filter
    let wheelAccum = 0;
    let lastWheelTs = 0;
    let lastWheelAbs = 0;
    let ignoreInertiaTail = false;
    let touchStartY = null;
    let wasScrolledDown = !startAtTop;
    let returnedToTopAt = 0;

    function lockStory() {
        if (!isStoryLocked) {
            isStoryLocked = true;
            window.scrollTo(0, 0);
            document.documentElement.classList.add('story-locked');
        }
    }

    function unlockStory() {
        if (isStoryLocked) {
            isStoryLocked = false;
            document.documentElement.classList.remove('story-locked');
        }
    }

    if (startAtTop) {
        lockStory();
    }

    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function updateProgressUI(timeSec) {
        if (progressFill) {
            const pct = Math.min(100, Math.max(0, (timeSec / Math.max(1, STOPS[STOPS.length - 1].time)) * 100));
            progressFill.style.width = `${pct.toFixed(2)}%`;
        }
    }

    function setActiveIndicators(stopIndex) {
        dots.forEach((dot) => {
            dot.classList.toggle('is-active', Number(dot.dataset.stopBtn) === stopIndex);
        });
        progSteps.forEach((btn) => {
            btn.classList.toggle('is-current', Number(btn.dataset.stopBtn) === stopIndex);
        });
    }

    function hideStopPanels(keepProgramsBar) {
        clearTimeout(promptTimer);
        beats.forEach((beat) => beat.classList.remove('is-visible'));
        if (!keepProgramsBar && programsStageBar) {
            programsStageBar.classList.remove('is-visible');
        }
        if (promptPill) {
            promptPill.classList.remove('is-visible');
        }
    }

    function showStopPanels(stopIndex, showPromptDelayed = true) {
        const stop = STOPS[stopIndex];
        beats.forEach((beat) => {
            beat.classList.toggle('is-visible', Number(beat.dataset.stop) === stopIndex);
        });

        const inPrograms = stopIndex >= 3 && stopIndex <= 6;
        if (programsStageBar) {
            programsStageBar.classList.toggle('is-visible', inPrograms);
        }

        setActiveIndicators(stopIndex);

        if (promptText && stop) {
            promptText.innerHTML = stop.prompt;
        }

        clearTimeout(promptTimer);
        if (promptPill) {
            if (showPromptDelayed) {
                promptTimer = setTimeout(() => {
                    if (!isTransitioning) {
                        promptPill.classList.add('is-visible');
                    }
                }, 100);
            } else {
                promptPill.classList.add('is-visible');
            }
        }
    }

    function cancelActivePlayback() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (!video.paused) {
            video.pause();
        }
    }

    function finishArrival(targetIndex) {
        cancelActivePlayback();
        const targetTime = Math.min(STOPS[targetIndex].time, Math.max(0, videoDuration - 0.04));
        if (video.readyState >= 1 && Math.abs(video.currentTime - targetTime) > 0.03) {
            video.currentTime = targetTime;
        }
        updateProgressUI(targetTime);
        currentStop = targetIndex;
        isTransitioning = false;
        cooldownUntil = performance.now() + 130;
        showStopPanels(targetIndex, true);
    }

    function animateReverseOrFallback(startTime, targetTime, targetIndex, baseDurationMs) {
        const startTs = performance.now();
        let preRevealed = false;

        function step(now) {
            const elapsed = now - startTs;
            const rawT = Math.min(1, elapsed / baseDurationMs);
            const eased = easeInOutCubic(rawT);
            const nextTime = startTime + (targetTime - startTime) * eased;

            if (video.readyState >= 2 && Math.abs(video.currentTime - nextTime) > 0.015) {
                video.currentTime = nextTime;
            }
            updateProgressUI(nextTime);

            if (!preRevealed && rawT >= 0.88) {
                preRevealed = true;
                showStopPanels(targetIndex, false);
                if (promptPill) promptPill.classList.remove('is-visible');
            }

            if (rawT < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                finishArrival(targetIndex);
            }
        }

        rafId = requestAnimationFrame(step);
    }

    function goToStop(targetIndex) {
        if (targetIndex < 0 || targetIndex >= STOPS.length) return;
        if (isTransitioning || targetIndex === currentStop) return;

        cancelActivePlayback();
        isTransitioning = true;

        const fromIndex = currentStop;
        const targetStop = STOPS[targetIndex];
        const targetTime = Math.min(targetStop.time, Math.max(0, videoDuration - 0.04));
        const startTime = video.readyState >= 1 ? video.currentTime : STOPS[fromIndex].time;
        const deltaSec = targetTime - startTime;

        // Keep top "Our Programs" pill bar smoothly visible when gliding between Playgroup -> Nursery -> LKG -> UKG
        const stayInPrograms = fromIndex >= 3 && fromIndex <= 6 && targetIndex >= 3 && targetIndex <= 6;
        hideStopPanels(stayInPrograms);
        setActiveIndicators(targetIndex);

        if (Math.abs(deltaSec) < 0.06) {
            finishArrival(targetIndex);
            return;
        }

        // Forward movement: native hardware-decoded playback >= 1.0x for high-FPS fluid motion
        if (deltaSec > 0) {
            const multiJumpRate = Math.min(2.6, Math.max(targetStop.rate, deltaSec / 1.9));
            const baseRate = Math.abs(targetIndex - fromIndex) > 1 ? multiJumpRate : targetStop.rate;
            let preRevealed = false;

            video.playbackRate = baseRate;
            const playPromise = video.play();

            const monitorForward = () => {
                const nowTime = video.currentTime;
                const remaining = targetTime - nowTime;
                updateProgressUI(nowTime);

                // Cushion smoothly down to native 1.0x (never sub-1.0x choppy slow-mo!)
                if (baseRate > 1.0 && remaining <= 0.30 && remaining > 0.02) {
                    const t = remaining / 0.30;
                    video.playbackRate = 1.0 + (baseRate - 1.0) * t;
                }

                // Materialize glass card smoothly right as camera glides into frame
                if (!preRevealed && remaining <= 0.24) {
                    preRevealed = true;
                    showStopPanels(targetIndex, false);
                    if (promptPill) promptPill.classList.remove('is-visible');
                }

                if (remaining <= 0.025 || video.ended) {
                    finishArrival(targetIndex);
                    return;
                }

                rafId = requestAnimationFrame(monitorForward);
            };

            if (playPromise && typeof playPromise.then === 'function') {
                playPromise
                    .then(() => {
                        rafId = requestAnimationFrame(monitorForward);
                    })
                    .catch(() => {
                        const fallbackMs = Math.min(2200, Math.max(850, (deltaSec / baseRate) * 1000));
                        animateReverseOrFallback(startTime, targetTime, targetIndex, fallbackMs);
                    });
            } else {
                rafId = requestAnimationFrame(monitorForward);
            }
        } else {
            // Reverse movement (scrolling up): crisp, responsive tween back to previous stop
            const reverseMs = Math.min(1450, Math.max(750, Math.abs(deltaSec) * 340));
            animateReverseOrFallback(startTime, targetTime, targetIndex, reverseMs);
        }
    }

    function releaseDownToPage() {
        unlockStory();
        const nextSection = document.getElementById('featured-activities') || story.nextElementSibling;
        const targetY = nextSection ? nextSection.offsetTop - 20 : window.innerHeight;
        requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        });
    }

    // Track return from lower sections so upward scroll settles at Daily Life first
    window.addEventListener('scroll', () => {
        if (isStoryLocked) {
            if (window.scrollY !== 0) window.scrollTo(0, 0);
            return;
        }
        const atTop = window.scrollY <= 8;
        if (wasScrolledDown && atTop) {
            returnedToTopAt = performance.now();
            wheelAccum = 0;
        }
        wasScrolledDown = !atTop;
    }, { passive: true });

    // Wheel / Trackpad handler — keeps video 100% pinned while locked
    window.addEventListener('wheel', (e) => {
        const dy = e.deltaY;
        const now = performance.now();
        const timeGap = now - lastWheelTs;
        const absDy = Math.abs(dy);

        if (timeGap > 140) {
            wheelAccum = 0;
            ignoreInertiaTail = false;
        } else if (ignoreInertiaTail && absDy > lastWheelAbs + 5) {
            // User pushed fingers again -> new intentional swipe
            ignoreInertiaTail = false;
            wheelAccum = 0;
        }

        // Reset accumulator if scroll direction reversed
        if ((dy > 0 && wheelAccum < 0) || (dy < 0 && wheelAccum > 0)) {
            wheelAccum = 0;
        }

        lastWheelTs = now;
        lastWheelAbs = absDy;

        if (isStoryLocked) {
            if (isTransitioning) {
                e.preventDefault();
                ignoreInertiaTail = true;
                wheelAccum = 0;
                return;
            }

            if (ignoreInertiaTail || now < cooldownUntil) {
                e.preventDefault();
                return;
            }

            wheelAccum += dy;

            if (wheelAccum >= 18) {
                wheelAccum = 0;
                if (currentStop < STOPS.length - 1) {
                    e.preventDefault();
                    ignoreInertiaTail = true;
                    goToStop(currentStop + 1);
                } else {
                    // Finished final stop (Daily Life) -> unlock & release smoothly down the page!
                    unlockStory();
                }
                return;
            }

            if (wheelAccum <= -18) {
                wheelAccum = 0;
                e.preventDefault();
                if (currentStop > 0) {
                    ignoreInertiaTail = true;
                    goToStop(currentStop - 1);
                }
                return;
            }

            // Swallow sub-threshold ticks too so page NEVER drifts even 1px while locked
            e.preventDefault();
            return;
        }

        // Not locked: check if user scrolled back to very top and wants to re-enter story upwards
        if (window.scrollY <= 6 && dy < 0) {
            e.preventDefault();
            if (now - returnedToTopAt < 320) return;
            wheelAccum += dy;
            if (wheelAccum <= -20) {
                wheelAccum = 0;
                ignoreInertiaTail = true;
                lockStory();
                if (currentStop > 0) {
                    goToStop(currentStop - 1);
                }
            }
        }
    }, { passive: false });

    // Touch swipe support for mobile / tablet
    story.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    story.addEventListener('touchmove', (e) => {
        if (touchStartY === null) return;
        const dy = touchStartY - e.touches[0].clientY;

        if (isStoryLocked) {
            if (dy > 0 && currentStop === STOPS.length - 1 && !isTransitioning && performance.now() >= cooldownUntil) {
                // At Daily Life swiping up (scrolling down) -> unlock into rest of site
                touchStartY = null;
                unlockStory();
                return;
            }
            e.preventDefault();
            if (isTransitioning || performance.now() < cooldownUntil || Math.abs(dy) < 24) return;
            touchStartY = null;
            if (dy > 0 && currentStop < STOPS.length - 1) {
                goToStop(currentStop + 1);
            } else if (dy < 0 && currentStop > 0) {
                goToStop(currentStop - 1);
            }
            return;
        }

        // Re-lock when swiping down at top of page
        if (window.scrollY <= 6 && dy < -24 && performance.now() - returnedToTopAt >= 320) {
            e.preventDefault();
            touchStartY = null;
            lockStory();
            if (currentStop > 0) {
                goToStop(currentStop - 1);
            }
        }
    }, { passive: false });

    // Keyboard navigation (ArrowDown / ArrowUp / PageDown / Space)
    window.addEventListener('keydown', (e) => {
        if (!isStoryLocked && window.scrollY > 8) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
            if (isTransitioning) {
                e.preventDefault();
                return;
            }
            if (currentStop < STOPS.length - 1) {
                e.preventDefault();
                lockStory();
                goToStop(currentStop + 1);
            } else if (isStoryLocked) {
                e.preventDefault();
                releaseDownToPage();
            }
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
            if (isTransitioning) {
                e.preventDefault();
                return;
            }
            if (currentStop > 0) {
                e.preventDefault();
                lockStory();
                goToStop(currentStop - 1);
            }
        }
    });

    // Clickable "Scroll to continue" / "Scroll Story" buttons
    nextStopButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (isTransitioning) return;
            if (currentStop < STOPS.length - 1) {
                lockStory();
                goToStop(currentStop + 1);
            } else {
                releaseDownToPage();
            }
        });
    });

    // Clickable chapter rail dots & program stage pills
    stopJumpButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.stopBtn);
            lockStory();
            goToStop(idx);
        });
    });

    // Sync initial video metadata & starting frame
    const applyInitialState = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
            videoDuration = video.duration;
        }
        const initTime = Math.min(STOPS[currentStop].time, Math.max(0, videoDuration - 0.04));
        video.currentTime = initTime;
        updateProgressUI(initTime);
        showStopPanels(currentStop, false);
    };

    if (video.readyState >= 1) {
        applyInitialState();
    } else {
        video.addEventListener('loadedmetadata', applyInitialState, { once: true });
        showStopPanels(currentStop, false);
    }

    // Expose controller for navbar anchor jumps
    window.__storyController = {
        goToStop(idx) {
            lockStory();
            goToStop(idx);
        },
        completeForPageScroll() {
            cancelActivePlayback();
            isTransitioning = false;
            currentStop = STOPS.length - 1;
            unlockStory();
            const endTime = Math.min(STOPS[currentStop].time, Math.max(0, videoDuration - 0.04));
            if (video.readyState >= 1) {
                video.currentTime = endTime;
            }
            updateProgressUI(endTime);
            showStopPanels(currentStop, false);
        }
    };
}

// Interactive Polaroid Scrapbook Carousel + Drag + Auto-Glide + Fullscreen Lightbox
function initJoyScrapbookCarousel() {
    const track = document.getElementById('galleryCarousel');
    const section = document.getElementById('gallery');
    const cards = Array.from(document.querySelectorAll('.joy-polaroid'));
    const progressFill = document.getElementById('joyProgressFill');
    const toggleBtn = document.getElementById('joyAutoplayToggle');
    const toggleIcon = document.getElementById('joyAutoplayIcon');
    const toggleLabel = document.getElementById('joyAutoplayLabel');

    // Lightbox elements
    const lightbox = document.getElementById('joyLightbox');
    const lbImg = document.getElementById('joyLbImg');
    const lbCaption = document.getElementById('joyLbCaption');
    const lbCounter = document.getElementById('joyLbCounter');
    const lbClose = document.getElementById('joyLbClose');
    const lbPrev = document.getElementById('joyLbPrev');
    const lbNext = document.getElementById('joyLbNext');

    if (!track || cards.length === 0) return;

    let isAutoPlaying = true;
    let isHoveredOrTouched = false;
    let isSectionInView = false;
    let isDragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let glideDir = 1;
    let lbIndex = 0;

    // Observe visibility so auto-glide only runs while gallery is in view
    if ('IntersectionObserver' in window && section) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                isSectionInView = e.isIntersecting;
            });
        }, { threshold: 0.15 });
        io.observe(section);
    } else {
        isSectionInView = true;
    }

    function updateProgressAndSpotlight() {
        const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
        const pct = Math.min(100, Math.max(8, (track.scrollLeft / maxScroll) * 100));
        if (progressFill) {
            progressFill.style.width = `${pct.toFixed(1)}%`;
        }

        // Highlight Polaroid closest to viewport center
        const trackRect = track.getBoundingClientRect();
        const centerX = trackRect.left + trackRect.width / 2;
        let closestIdx = -1;
        let closestDist = Infinity;

        cards.forEach((card, idx) => {
            const r = card.getBoundingClientRect();
            const cardCenter = r.left + r.width / 2;
            const dist = Math.abs(cardCenter - centerX);
            if (dist < closestDist) {
                closestDist = dist;
                closestIdx = idx;
            }
        });

        cards.forEach((card, idx) => {
            card.classList.toggle('is-spotlight', idx === closestIdx);
        });
    }

    // Continuous smooth auto-glide loop
    function autoGlideTick() {
        const lightboxOpen = lightbox && lightbox.classList.contains('is-open');
        if (isAutoPlaying && isSectionInView && !isHoveredOrTouched && !isDragging && !lightboxOpen) {
            const maxScroll = track.scrollWidth - track.clientWidth;
            if (maxScroll > 10) {
                track.scrollLeft += 0.9 * glideDir;
                if (track.scrollLeft >= maxScroll - 2) {
                    glideDir = -1;
                } else if (track.scrollLeft <= 2) {
                    glideDir = 1;
                }
            }
        }
        requestAnimationFrame(autoGlideTick);
    }
    requestAnimationFrame(autoGlideTick);

    track.addEventListener('scroll', updateProgressAndSpotlight, { passive: true });
    window.addEventListener('resize', updateProgressAndSpotlight);
    setTimeout(updateProgressAndSpotlight, 200);

    // Pause auto-glide on hover / touch
    track.addEventListener('mouseenter', () => { isHoveredOrTouched = true; });
    track.addEventListener('mouseleave', () => {
        isHoveredOrTouched = false;
        isDragging = false;
        track.classList.remove('is-dragging');
    });
    track.addEventListener('touchstart', () => { isHoveredOrTouched = true; }, { passive: true });
    track.addEventListener('touchend', () => {
        setTimeout(() => { isHoveredOrTouched = false; }, 1200);
    }, { passive: true });

    // Mouse Drag-to-Swipe
    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.pageX;
        dragStartScroll = track.scrollLeft;
        track.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.pageX - dragStartX;
        if (Math.abs(dx) > 6) {
            dragMoved = true;
        }
        track.scrollLeft = dragStartScroll - dx * 1.25;
    });

    window.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('is-dragging');
    });

    // Auto-Glide Toggle Button
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            isAutoPlaying = !isAutoPlaying;
            toggleBtn.classList.toggle('is-playing', isAutoPlaying);
            if (toggleIcon) toggleIcon.textContent = isAutoPlaying ? 'pause' : 'play_arrow';
            if (toggleLabel) toggleLabel.textContent = isAutoPlaying ? 'Auto-Glide' : 'Paused';
        });
    }

    // Lightbox Viewer
    let singleModalMode = false;

    function openLightbox(idx) {
        if (!lightbox || !lbImg) return;
        singleModalMode = false;
        if (lbPrev) lbPrev.style.display = 'inline-flex';
        if (lbNext) lbNext.style.display = 'inline-flex';
        lbIndex = (idx + cards.length) % cards.length;
        const card = cards[lbIndex];
        const imgEl = card.querySelector('img');
        if (!imgEl) return;

        lbImg.src = imgEl.src;
        lbImg.alt = imgEl.alt;
        if (lbCaption) lbCaption.textContent = card.dataset.caption || imgEl.alt;
        if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${cards.length}`;
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
    }

    window.__openCustomLightbox = (src, title, badgeText) => {
        if (!lightbox || !lbImg) return;
        singleModalMode = true;
        if (lbPrev) lbPrev.style.display = 'none';
        if (lbNext) lbNext.style.display = 'none';
        lbImg.src = src;
        lbImg.alt = title || 'Activity Winner';
        if (lbCaption) lbCaption.textContent = title || 'Shining Star';
        if (lbCounter) lbCounter.textContent = badgeText || 'Winner';
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
    };

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
    }

    cards.forEach((card, idx) => {
        card.addEventListener('click', () => {
            if (dragMoved) return; // Ignore click at end of a drag gesture
            openLightbox(idx);
        });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(lbIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => openLightbox(lbIndex + 1));
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    window.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (!singleModalMode && e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
        if (!singleModalMode && e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    });
}
