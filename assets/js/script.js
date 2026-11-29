/**
 * The Missing Five – Single Page Application (SPA) Controller
 *
 * Page Sections:
 * 1. #home     – Final Investigation (Interrogation spotlight animation & CTA)
 * 2. #identify – Identify The Culprit (Suspect input & strict validation)
 * 3. #confirm  – Final Accusation Confirmation ("IT HAS TO BE [USER INPUT]!")
 * 4. #result   – Investigation Result (Typewriter case report & stamp)
 * 5. #wrong    – Wrong Suspect (Retry button)
 * 6. #secret   – Secret Reveal (Abam confession: "SHHH...")
 * 7. #complete – Final Completion ("Good Work, Detective!" & Back to Home)
 */
(function () {
    'use strict';

    const INITIAL_DARK_DELAY_MS = 800; // 0.5–1s initial dark state on Home
    const FLICKER_DURATION_MS = 2600;  // 2–3s flickering effect on Home

    const TYPEWRITER_INITIAL_DELAY_MS = 350; // Pause after paper appears before typing starts
    const TYPEWRITER_CHAR_SPEED_MS = 28;     // 25–40ms per character
    const TYPEWRITER_PARAGRAPH_PAUSE_MS = 450; // 400–600ms pause between paragraphs

    const INVALID_SUSPECT_MESSAGE = 'Invalid suspect. Please enter a valid suspect name or role.';

    /**
     * Strict Lookup Tables for the Allowed Identities & Their Outcome Mapping
     * Outcome keys:
     * - "courier"        (Bama / Courier / The Courier)
     * - "security"       (Amab / Security / The Security)
     * - "loading_worker" (Maba / Worker / Loading Worker / The Loading Worker)
     * - "abam"           (Abam -> Resolved)
     */
    const VALID_SUSPECT_NAMES = Object.freeze({
        'bama': { id: 'bama', canonical: 'Bama', category: 'suspect_name', outcome: 'courier' },
        'maba': { id: 'maba', canonical: 'Maba', category: 'suspect_name', outcome: 'loading_worker' },
        'amab': { id: 'amab', canonical: 'Amab', category: 'suspect_name', outcome: 'security' },
        'abam': { id: 'abam', canonical: 'Abam', category: 'suspect_name', outcome: 'abam' }
    });

    const VALID_JOB_TITLES = Object.freeze({
        'courier': { id: 'courier', canonical: 'Courier', category: 'job_title', outcome: 'courier' },
        'security': { id: 'security', canonical: 'Security', category: 'job_title', outcome: 'security' },
        'worker': { id: 'loading_worker', canonical: 'Loading Worker', category: 'job_title', outcome: 'loading_worker' },
        'loading worker': { id: 'loading_worker', canonical: 'Loading Worker', category: 'job_title', outcome: 'loading_worker' }
    });

    /**
     * Storyline Data for the 4 Investigation Result Outcomes on #result
     */
    const RESULT_REPORTS = Object.freeze({
        courier: {
            outcomeKey: 'courier',
            resolved: false,
            heading: 'Case Update: Investigation Failed',
            stampSrc: 'assets/images/case%20unresolved.png',
            stampAlt: 'CASE STATUS: UNRESOLVED',
            paragraphs: [
                {
                    text: 'Your team has identified the courier as the\nperson responsible for the disappearance.',
                    bold: false
                },
                {
                    text: 'The courier was questioned regarding the\nshipment and denied taking the missing boxes.',
                    bold: false
                },
                {
                    text: 'After reviewing the original delivery records,\ninvestigators confirmed that all five boxes\nwere delivered to the warehouse.',
                    bold: false
                },
                {
                    text: 'The courier was cleared of suspicion.',
                    bold: false
                },
                {
                    text: 'Meanwhile, the real culprit remains\nunidentified.',
                    bold: false
                },
                {
                    text: 'The investigation has failed.',
                    bold: true
                },
                {
                    text: 'The missing flavors are still unaccounted for.',
                    bold: false
                }
            ]
        },
        security: {
            outcomeKey: 'security',
            resolved: false,
            heading: 'Case Update: Investigation Failed',
            stampSrc: 'assets/images/case%20unresolved.png',
            stampAlt: 'CASE STATUS: UNRESOLVED',
            paragraphs: [
                {
                    text: 'Your team has accused the security guard of\nbeing responsible for the missing shipment.',
                    bold: false
                },
                {
                    text: 'The guard was immediately questioned and his\naccess records were reviewed.',
                    bold: false
                },
                {
                    text: 'Although he was unable to explain the\nunidentified visitor entry, no evidence\nconnected him directly to the missing boxes.',
                    bold: false
                },
                {
                    text: 'The guard was cleared of the theft.',
                    bold: false
                },
                {
                    text: 'During the investigation, the actual culprit had\nalready left the scene.',
                    bold: false
                },
                {
                    text: 'The investigation has failed.',
                    bold: true
                },
                {
                    text: 'The missing flavors are still unaccounted for.',
                    bold: false
                }
            ]
        },
        loading_worker: {
            outcomeKey: 'loading_worker',
            resolved: false,
            heading: 'Case Update: Investigation Failed',
            stampSrc: 'assets/images/case%20unresolved.png',
            stampAlt: 'CASE STATUS: UNRESOLVED',
            paragraphs: [
                {
                    text: 'Your team has identified the loading worker as the culprit.',
                    bold: false
                },
                {
                    text: 'The worker was questioned about the missing shipment\nand the discrepancy in the receiving report.',
                    bold: false
                },
                {
                    text: 'However, the initial inspection records confirmed that all five\nboxes were present before the worker left the loading dock.',
                    bold: false
                },
                {
                    text: 'The worker was cleared of responsibility.',
                    bold: false
                },
                {
                    text: 'The real culprit successfully\navoided suspicion.',
                    bold: false
                },
                {
                    text: 'The investigation has failed.',
                    bold: true
                },
                {
                    text: 'The missing flavors are still unaccounted for.',
                    bold: false
                }
            ]
        },
        abam: {
            outcomeKey: 'abam',
            resolved: true,
            heading: '',
            stampSrc: 'assets/images/caseresolved.png',
            stampAlt: 'CASE STATUS: RESOLVED',
            paragraphs: [
                {
                    text: 'Dear Detectives,',
                    bold: false
                },
                {
                    text: 'Well, well, well...\nYou actually figured it out.',
                    bold: false
                },
                {
                    text: 'Yes. It was me.\nI took the two boxes because I simply couldn\'t wait to\ntry the new Mister Potato flavors!',
                    bold: false
                },
                {
                    text: 'I thought I could sneak in, grab a little\nsomething, and nobody would notice.',
                    bold: false
                },
                {
                    text: 'But then I had an idea.\nWhat if I led the investigation myself?',
                    bold: false
                },
                {
                    text: 'I could help everyone look for the culprit while keeping\nthe truth hidden. Unfortunately, I didn\'t expect you to be such\ngood detectives. I guess I underestimated you.',
                    bold: false
                },
                {
                    text: 'Sorry for the trouble!\nSee you at the next investigation!\nPlease don\'t tell anyone...',
                    bold: false
                },
                {
                    text: 'Your very guilty investigation leader,\nAbam',
                    bold: true
                }
            ]
        }
    });

    /**
     * Application State
     */
    const state = {
        currentSectionId: 'home',
        submittedInput: '',
        validatedIdentity: null,
        typewriterTimerId: null,
        isTypingComplete: false,
        homeAnimationTimeoutId: null
    };

    /**
     * SPA Section Switcher
     * Hides all sections, activates the target section, and triggers setup hooks
     */
    function showSection(sectionId) {
        const sections = document.querySelectorAll('.page-section');
        let targetFound = false;

        sections.forEach(function (sec) {
            if (sec.id === sectionId) {
                sec.classList.add('is-active');
                targetFound = true;
            } else {
                sec.classList.remove('is-active');
            }
        });

        if (!targetFound && sections.length > 0) {
            sections[0].classList.add('is-active');
            sectionId = sections[0].id;
        }

        state.currentSectionId = sectionId;
        window.scrollTo(0, 0);

        // Run section-specific entry logic
        if (sectionId === 'home') {
            startHomeSpotlightAnimation();
        } else if (sectionId === 'identify') {
            resetIdentifyForm();
        } else if (sectionId === 'confirm') {
            renderConfirmSection();
        } else if (sectionId === 'result') {
            startResultReportSequence();
        }
    }

    /**
     * Reset complete investigation state and go back to Home (#home)
     */
    function resetInvestigation() {
        state.submittedInput = '';
        state.validatedIdentity = null;
        state.isTypingComplete = false;

        if (state.typewriterTimerId !== null) {
            window.clearTimeout(state.typewriterTimerId);
            state.typewriterTimerId = null;
        }

        // Clear session storage if any
        try {
            sessionStorage.clear();
            localStorage.removeItem('finalAccusationRawInput');
            localStorage.removeItem('finalAccusationSuspect');
            localStorage.removeItem('finalAccusationOutcome');
        } catch (e) { /* ignore */ }

        showSection('home');
    }

    /**
     * Validates raw user input against the allowed suspect identities.
     *
     * @param {string} rawInput
     * @returns {{ isValid: boolean, identity: { id: string, canonical: string, category: string, outcome: string } | null, cleanedInput: string }}
     */
    function validateSuspectInput(rawInput) {
        if (typeof rawInput !== 'string') {
            return { isValid: false, identity: null, cleanedInput: '' };
        }

        const cleanedInput = rawInput.trim().replace(/\s+/g, ' ');
        const normalized = cleanedInput.toLowerCase();

        if (!normalized) {
            return { isValid: false, identity: null, cleanedInput: '' };
        }

        // Category 1: Suspect Names (exact match only)
        if (Object.prototype.hasOwnProperty.call(VALID_SUSPECT_NAMES, normalized)) {
            return {
                isValid: true,
                identity: VALID_SUSPECT_NAMES[normalized],
                cleanedInput: cleanedInput
            };
        }

        // Category 2: Job Titles / Roles (exact match or optional "the " prefix)
        const roleKey = normalized.startsWith('the ')
            ? normalized.slice(4).trim()
            : normalized;

        if (Object.prototype.hasOwnProperty.call(VALID_JOB_TITLES, roleKey)) {
            return {
                isValid: true,
                identity: VALID_JOB_TITLES[roleKey],
                cleanedInput: cleanedInput
            };
        }

        return { isValid: false, identity: null, cleanedInput: '' };
    }

    /* ======================================================================
       PAGE 1: HOME CONTROLLER (#home)
       ====================================================================== */
    let hasHomeAnimationRun = false;

    function startHomeSpotlightAnimation() {
        const scene = document.getElementById('spotlightScene');
        const beam = document.getElementById('spotlightBeam');

        if (!scene || !beam) return;

        // If it already completed once in the current page session, leave it ON
        if (hasHomeAnimationRun) {
            scene.dataset.state = 'on';
            return;
        }

        scene.dataset.state = 'off';

        if (state.homeAnimationTimeoutId !== null) {
            window.clearTimeout(state.homeAnimationTimeoutId);
        }

        state.homeAnimationTimeoutId = window.setTimeout(function () {
            scene.dataset.state = 'flickering';

            function onFlickerEnd(event) {
                if (event.animationName === 'spotlightFlicker') {
                    beam.removeEventListener('animationend', onFlickerEnd);
                    scene.dataset.state = 'on';
                    hasHomeAnimationRun = true;
                }
            }

            beam.addEventListener('animationend', onFlickerEnd);

            window.setTimeout(function () {
                scene.dataset.state = 'on';
                hasHomeAnimationRun = true;
            }, FLICKER_DURATION_MS + 50);
        }, INITIAL_DARK_DELAY_MS);
    }

    function initHomePage() {
        const submitVerdictBtn = document.getElementById('submitVerdictBtn');
        if (submitVerdictBtn) {
            submitVerdictBtn.addEventListener('click', function () {
                showSection('identify');
            });
        }
    }

    /* ======================================================================
       PAGE 2: IDENTIFY THE CULPRIT CONTROLLER (#identify)
       ====================================================================== */
    function resetIdentifyForm() {
        const input = document.getElementById('suspectNameInput');
        const submitBtn = document.getElementById('submitAccusationBtn');
        const errorEl = document.getElementById('suspectValidationError');

        if (input) {
            input.value = '';
            input.removeAttribute('aria-invalid');
        }
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.hidden = true;
        }
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-disabled', 'true');
        }
    }

    function initIdentifyPage() {
        const form = document.getElementById('accusationForm');
        const input = document.getElementById('suspectNameInput');
        const submitBtn = document.getElementById('submitAccusationBtn');
        const errorEl = document.getElementById('suspectValidationError');
        const brandBackBtn = document.getElementById('brandBackHomeBtn');

        if (brandBackBtn) {
            brandBackBtn.addEventListener('click', function () {
                showSection('home');
            });
        }

        if (!form || !input || !submitBtn) return;

        function hideError() {
            if (errorEl) {
                errorEl.textContent = '';
                errorEl.hidden = true;
            }
            input.removeAttribute('aria-invalid');
        }

        function showError(message) {
            if (errorEl) {
                errorEl.textContent = message;
                errorEl.hidden = false;
            }
            input.setAttribute('aria-invalid', 'true');
        }

        function syncButtonState() {
            const hasValue = input.value.trim().length > 0;
            submitBtn.disabled = !hasValue;
            submitBtn.setAttribute('aria-disabled', String(!hasValue));
        }

        input.addEventListener('input', function () {
            syncButtonState();
            hideError();
        });
        input.addEventListener('change', syncButtonState);

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            const rawValue = input.value;
            if (!rawValue || rawValue.trim().length === 0) {
                syncButtonState();
                input.focus();
                return;
            }

            const validation = validateSuspectInput(rawValue);

            if (!validation.isValid || !validation.identity) {
                showError(INVALID_SUSPECT_MESSAGE);
                input.focus();
                return;
            }

            hideError();

            // Save in application state
            state.submittedInput = validation.cleanedInput;
            state.validatedIdentity = validation.identity;

            showSection('confirm');
        });
    }

    /* ======================================================================
       PAGE 3: FINAL ACCUSATION CONFIRMATION CONTROLLER (#confirm)
       ====================================================================== */
    function renderConfirmSection() {
        const suspectDisplayEl = document.getElementById('accusationSuspectDisplay');
        const bubbleTextEl = document.getElementById('accusationBubbleText');

        const upperText = (state.submittedInput || '').toUpperCase();
        const displayTarget = upperText ? upperText + '!' : '';

        if (suspectDisplayEl) {
            suspectDisplayEl.textContent = displayTarget;
        }

        if (bubbleTextEl) {
            bubbleTextEl.setAttribute('aria-label', 'IT HAS TO BE ' + displayTarget);
        }
    }

    function initConfirmPage() {
        const confirmPage = document.getElementById('confirm');
        if (!confirmPage) return;

        function proceedToResult() {
            showSection('result');
        }

        confirmPage.addEventListener('click', proceedToResult);
        confirmPage.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                proceedToResult();
            }
        });
    }

    /* ======================================================================
       PAGE 4: INVESTIGATION RESULT CONTROLLER (#result)
       ====================================================================== */
    function prepareTypewriterSpans(containerEl, text) {
        containerEl.innerHTML = '';
        const charSpans = [];
        const lines = text.split('\n');

        for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
            const lineText = lines[lineIdx];
            for (let charIdx = 0; charIdx < lineText.length; charIdx++) {
                const span = document.createElement('span');
                span.className = 'type-char';
                span.textContent = lineText[charIdx];
                containerEl.appendChild(span);
                charSpans.push(span);
            }
            if (lineIdx < lines.length - 1) {
                containerEl.appendChild(document.createElement('br'));
            }
        }

        return charSpans;
    }

    /**
     * Builds dual-layer (stroke behind fill) character spans for the outlined report heading
     * so adjacent character strokes merge cleanly in the background and never overlap onto the cream fill.
     */
    function prepareHeadingTypewriterSpans(headingEl, text) {
        headingEl.innerHTML = '';

        const strokeLayer = document.createElement('span');
        strokeLayer.className = 'heading-stroke-layer';
        strokeLayer.setAttribute('aria-hidden', 'true');

        const fillLayer = document.createElement('span');
        fillLayer.className = 'heading-fill-layer';

        const strokeSpans = prepareTypewriterSpans(strokeLayer, text);
        const fillSpans = prepareTypewriterSpans(fillLayer, text);

        headingEl.appendChild(strokeLayer);
        headingEl.appendChild(fillLayer);

        const pairedChars = [];
        for (let i = 0; i < fillSpans.length; i++) {
            const sSpan = strokeSpans[i];
            const fSpan = fillSpans[i];
            pairedChars.push({
                classList: {
                    add: function (cls) {
                        if (sSpan) sSpan.classList.add(cls);
                        if (fSpan) fSpan.classList.add(cls);
                    }
                }
            });
        }

        return pairedChars;
    }

    function startResultReportSequence() {
        const resultPage = document.getElementById('result');
        const headingEl = document.getElementById('resultReportHeading');
        const bodyEl = document.getElementById('resultReportBody');
        const stampImgEl = document.getElementById('resultStampImg');

        if (!resultPage || !headingEl || !bodyEl || !stampImgEl) return;

        if (state.typewriterTimerId !== null) {
            window.clearTimeout(state.typewriterTimerId);
            state.typewriterTimerId = null;
        }

        state.isTypingComplete = false;
        resultPage.dataset.typingComplete = 'false';

        const outcomeKey = (state.validatedIdentity && RESULT_REPORTS[state.validatedIdentity.outcome])
            ? state.validatedIdentity.outcome
            : 'courier';

        const report = RESULT_REPORTS[outcomeKey];
        resultPage.dataset.outcome = report.outcomeKey;
        resultPage.dataset.resolved = String(report.resolved);

        stampImgEl.src = report.stampSrc;
        stampImgEl.alt = report.stampAlt;

        const typingBlocks = [];

        if (report.heading) {
            headingEl.hidden = false;
            const headingChars = prepareHeadingTypewriterSpans(headingEl, report.heading);
            if (headingChars.length > 0) {
                typingBlocks.push(headingChars);
            }
        } else {
            headingEl.hidden = true;
            headingEl.innerHTML = '';
        }

        bodyEl.innerHTML = '';
        report.paragraphs.forEach(function (para) {
            const pEl = document.createElement('p');
            pEl.className = 'result-paragraph' + (para.bold ? ' is-bold' : '');
            bodyEl.appendChild(pEl);

            const pChars = prepareTypewriterSpans(pEl, para.text);
            if (pChars.length > 0) {
                typingBlocks.push(pChars);
            }
        });

        let currentBlockIndex = 0;
        let currentCharIndex = 0;

        function finishTypingSequence() {
            if (state.isTypingComplete) return;
            state.isTypingComplete = true;
            if (state.typewriterTimerId !== null) {
                window.clearTimeout(state.typewriterTimerId);
                state.typewriterTimerId = null;
            }
            resultPage.dataset.typingComplete = 'true';
            resultPage.setAttribute('role', 'button');
            resultPage.setAttribute('tabindex', '0');
        }

        // Expose skip function for user interaction
        state.skipTypingSequence = function () {
            if (state.isTypingComplete) return false;

            // Stop timer
            if (state.typewriterTimerId !== null) {
                window.clearTimeout(state.typewriterTimerId);
                state.typewriterTimerId = null;
            }

            // Immediately reveal all characters across all blocks
            for (let b = 0; b < typingBlocks.length; b++) {
                const block = typingBlocks[b];
                for (let c = 0; c < block.length; c++) {
                    block[c].classList.add('is-typed');
                }
            }

            finishTypingSequence();
            return true;
        };

        function typeNextStep() {
            if (currentBlockIndex >= typingBlocks.length) {
                finishTypingSequence();
                return;
            }

            const currentBlock = typingBlocks[currentBlockIndex];

            if (currentCharIndex < currentBlock.length) {
                currentBlock[currentCharIndex].classList.add('is-typed');
                currentCharIndex += 1;
                state.typewriterTimerId = window.setTimeout(typeNextStep, TYPEWRITER_CHAR_SPEED_MS);
            } else {
                currentBlockIndex += 1;
                currentCharIndex = 0;

                if (currentBlockIndex < typingBlocks.length) {
                    state.typewriterTimerId = window.setTimeout(typeNextStep, TYPEWRITER_PARAGRAPH_PAUSE_MS);
                } else {
                    finishTypingSequence();
                }
            }
        }

        state.typewriterTimerId = window.setTimeout(typeNextStep, TYPEWRITER_INITIAL_DELAY_MS);
    }

    function initResultPage() {
        const resultPage = document.getElementById('result');
        if (!resultPage) return;

        let lastSkipTimestamp = 0;

        function handleResultInteraction(event) {
            // Rule: If typing is not complete, FIRST tap skips animation
            if (!state.isTypingComplete || resultPage.dataset.typingComplete !== 'true') {
                if (typeof state.skipTypingSequence === 'function') {
                    const didSkip = state.skipTypingSequence();
                    if (didSkip) {
                        lastSkipTimestamp = Date.now();
                        if (event) {
                            event.preventDefault();
                            event.stopPropagation();
                        }
                        return;
                    }
                }
            }

            // Guard against accidental double trigger on the same tap/click
            if (Date.now() - lastSkipTimestamp < 300) {
                return;
            }

            // Rule: SECOND tap after typing is complete continues to next page
            const outcomeKey = state.validatedIdentity ? state.validatedIdentity.outcome : '';
            if (outcomeKey === 'abam') {
                showSection('secret');
            } else {
                showSection('wrong');
            }
        }

        resultPage.addEventListener('click', handleResultInteraction);
        resultPage.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleResultInteraction(event);
            }
        });
    }

    /* ======================================================================
       PAGE 5A: WRONG SUSPECT CONTROLLER (#wrong)
       ====================================================================== */
    function initWrongPage() {
        const retryBtn = document.getElementById('retryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', function () {
                resetInvestigation();
            });
        }
    }

    /* ======================================================================
       PAGE 5B: SECRET REVEAL CONTROLLER (#secret)
       ====================================================================== */
    function initSecretPage() {
        const secretPage = document.getElementById('secret');
        if (!secretPage) return;

        function goToCompletion() {
            showSection('complete');
        }

        secretPage.addEventListener('click', goToCompletion);
        secretPage.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                goToCompletion();
            }
        });
    }

    /* ======================================================================
       PAGE 6: FINAL COMPLETION CONTROLLER (#complete)
       ====================================================================== */
    function initCompletePage() {
        const backHomeBtn = document.getElementById('backHomeBtn');
        if (backHomeBtn) {
            backHomeBtn.addEventListener('click', function () {
                resetInvestigation();
            });
        }
    }

    /* ======================================================================
       INITIALIZATION
       ====================================================================== */
    function initApp() {
        initHomePage();
        initIdentifyPage();
        initConfirmPage();
        initResultPage();
        initWrongPage();
        initSecretPage();
        initCompletePage();

        // Show the initial home section
        showSection('home');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();
