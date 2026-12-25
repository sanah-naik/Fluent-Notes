/**
 * Windows 11 Fluent Sticky Notes Application
 * Edge-Docked Quick Notes with Acrylic Glassmorphism & Fluent Micro-interactions
 */

(() => {
  'use strict';

  // --- Initial Seed Data (Interactive Tutorials for Fluent Notes) ---
  const DEFAULT_NOTES = [
    {
      id: "tutorial-welcome",
      title: "Welcome to Fluent Notes ✨",
      content: "Windows 11 Fluent Design edge-docked sticky notes!\n\n[x] Hover over any edge tab to peek preview\n[x] Click any tab to open rich-text editor\n[ ] Drag dock up/down using top grip ::: handle\n[ ] Discover shortcuts and customize colors!",
      color: "blue",
      tag: "guide",
      isFavorite: true,
      isPinned: false,
      pinnedPos: { x: 200, y: 150 },
      fontStyle: "clean",
      updatedAt: 1789322191000
    },
    {
      id: "tutorial-hotkeys",
      title: "Shortcuts & Hotkeys ⚡",
      content: "Boost your productivity with quick actions:\n\n• Ctrl + Alt + N : Create new sticky note\n• Ctrl + Alt + H : Tuck / Collapse dock to screen bezel\n• Click [ ⇄ ] : Switch dock between Left & Right edges\n• Double-click ::: grip handle to re-center vertically",
      color: "yellow",
      tag: "shortcuts",
      isFavorite: false,
      isPinned: false,
      pinnedPos: { x: 220, y: 170 },
      fontStyle: "clean",
      updatedAt: 1789322180000
    },
    {
      id: "tutorial-features",
      title: "Rich Text & Checklists 📝",
      content: "Everything you need for daily workflow:\n\n[x] Rich text formatting: Bold, Italic, Lists\n[x] Interactive task checklists with [ ] checkboxes\n[ ] Vibrant Fluent pastel colors (Yellow, Blue, Mint, Lavender, Peach, Slate)\n[ ] Fast search & tag filtering in dock header",
      color: "lavender",
      tag: "features",
      isFavorite: false,
      isPinned: false,
      pinnedPos: { x: 240, y: 190 },
      fontStyle: "clean",
      updatedAt: 1789322170000
    },
    {
      id: "tutorial-privacy",
      title: "100% Local & Private 🔒",
      content: "Your notes never leave your computer:\n\n• Fully offline desktop application\n• Automatically saved on this PC\n• Zero tracking, zero telemetry, zero cloud lock-in\n• Real-time backup protection",
      color: "mint",
      tag: "privacy",
      isFavorite: false,
      isPinned: false,
      pinnedPos: { x: 260, y: 210 },
      fontStyle: "clean",
      updatedAt: 1789322160000
    }
  ];

  // --- State ---
  let notes = [];
  let currentEditingId = null;
  let activePeekId = null;
  let peekHideTimeout = null;
  let isSoundEnabled = localStorage.getItem('win11_sticky_sound_enabled') === 'true'; // Default is false (MUTED)
  let isDiskReady = false;
  let audioCtx = null;
  let searchQuery = '';
  let currentTagFilter = 'all';
  let keyboardNavIndex = -1;

  // --- DOM Elements ---
  const winEdgeDock = document.getElementById('win-edge-dock');
  const dockTabList = document.getElementById('dock-tab-list');
  const edgeStackIndicator = document.getElementById('edge-stack-indicator');
  const btnAddNote = document.getElementById('btn-add-note');
  const peekCard = document.getElementById('peek-card');
  const peekCardInner = document.getElementById('peek-card-inner');
  const peekTitle = document.getElementById('peek-title');
  const peekCategoryTag = document.getElementById('peek-category-tag');
  const peekBody = document.getElementById('peek-body');
  const peekTimestamp = document.getElementById('peek-timestamp');
  const btnPeekPin = document.getElementById('btn-peek-pin');
  const btnPeekEdit = document.getElementById('btn-peek-edit');
  const btnPeekDelete = document.getElementById('btn-peek-delete');

  const editorOverlay = document.getElementById('editor-overlay');
  const editorWindow = document.getElementById('editor-window');
  const noteTitleInput = document.getElementById('note-title-input');
  const noteTagSelect = document.getElementById('note-tag-select');
  const dockTagChips = document.getElementById('dock-tag-chips');
  const noteBodyInput = document.getElementById('note-body-input');
  const saveStatusIndicator = document.getElementById('save-status-indicator');
  const btnManualSaveBottom = document.getElementById('btn-manual-save-bottom');
  const editorSaveToast = document.getElementById('editor-save-toast');
  const editorSaveToastText = document.getElementById('editor-save-toast-text');
  const noteCharCount = document.getElementById('note-char-count');
  const btnFavoriteNote = document.getElementById('btn-favorite-note');
  const iconStarOutline = document.getElementById('icon-star-outline');
  const iconStarFilled = document.getElementById('icon-star-filled');
  const btnPinNote = document.getElementById('btn-pin-note');
  const btnCaptionMinimize = document.getElementById('btn-caption-minimize');
  const btnCaptionMaximize = document.getElementById('btn-caption-maximize');
  const btnCaptionClose = document.getElementById('btn-caption-close');
  const btnEditorSizePresets = document.getElementById('btn-editor-size-presets');
  const editorSizePopover = document.getElementById('editor-size-popover');
  const btnResetNoteSize = document.getElementById('btn-reset-note-size');
  const editorResizeGrip = document.getElementById('editor-resize-grip');
  const btnDeleteNote = document.getElementById('btn-delete-note');
  const btnCloseNote = document.getElementById('btn-close-note');
  const paletteSwatches = document.querySelectorAll('.palette-swatch');

  const btnFormatBold = document.getElementById('btn-format-bold');
  const btnFormatItalic = document.getElementById('btn-format-italic');
  const btnFormatUnderline = document.getElementById('btn-format-underline');
  const btnFormatStrike = document.getElementById('btn-format-strike');
  const btnFormatBullet = document.getElementById('btn-format-bullet');
  const btnFormatCheck = document.getElementById('btn-format-check');
  const btnFontStyle = document.getElementById('btn-font-style');
  const fontStyleLabel = document.getElementById('font-style-label');

  const pinnedNotesContainer = document.getElementById('pinned-notes-container');
  const instructionBadge = document.getElementById('instruction-badge');
  const btnDismissBadge = document.getElementById('btn-dismiss-badge');

  const notesSearchInput = document.getElementById('notes-search-input');
  const notesCountBadge = document.getElementById('notes-count-badge');
  const btnThemeToggle = document.getElementById('btn-theme-toggle');
  const iconThemeDark = document.getElementById('icon-theme-dark');
  const iconThemeLight = document.getElementById('icon-theme-light');
  const btnWallpaperToggle = document.getElementById('btn-wallpaper-toggle');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');
  const btnDockSound = document.getElementById('btn-dock-sound');
  const dockIconSoundOff = document.getElementById('dock-icon-sound-off');
  const dockIconSoundOn = document.getElementById('dock-icon-sound-on');
  const btnEditorSoundToggle = document.getElementById('btn-editor-sound-toggle');
  const editorIconSoundOff = document.getElementById('editor-icon-sound-off');
  const editorIconSoundOn = document.getElementById('editor-icon-sound-on');
  const btnResetDemo = document.getElementById('btn-reset-demo');

  const clockTime = document.getElementById('clock-time');
  const clockDate = document.getElementById('clock-date');
  const trayNoteCount = document.getElementById('tray-note-count');
  const taskbarStickyApp = document.getElementById('taskbar-sticky-app');

  // --- Click-Through (desktop app only) ---
  // The window covers the screen, so it only takes the mouse while the pointer is over something of ours.
  const isElectron = !!(window.electronAPI && window.electronAPI.isElectron);
  const INTERACTIVE = '#win-edge-dock, #dock-expand-pill, #peek-card, #editor-window, #quick-capture, .pinned-note-card, .fluent-toast, .fluent-panel';
  let isClickThrough = true;
  let pointerX = -1;
  let pointerY = -1;

  function refreshClickThrough() {
    if (!isElectron) return;
    const under = pointerX < 0 ? null : document.elementFromPoint(pointerX, pointerY);
    const ignore = !(under && under.closest(INTERACTIVE));
    if (ignore === isClickThrough) return;
    isClickThrough = ignore;
    if (ignore) window.electronAPI.setIgnoreMouseEvents(true, { forward: true });
    else window.electronAPI.setIgnoreMouseEvents(false);
  }

  /** For changes that animate: check now and again once the movement has finished. */
  function refreshClickThroughSoon() {
    refreshClickThrough();
    setTimeout(refreshClickThrough, 320);
  }

  window.addEventListener('mousemove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!e.buttons) refreshClickThrough(); // never let go in the middle of a drag
  }, true);
  window.addEventListener('mouseup', () => setTimeout(refreshClickThrough), true);

  // Redrawing the tabs between mouse down and mouse up would swallow the click, so wait for the release
  let isPointerDown = false;
  let isRenderPending = false;

  function renderDockTabsSafely() {
    if (isPointerDown) isRenderPending = true;
    else renderDockTabs();
  }

  function releasePointer() {
    isPointerDown = false;
    if (!isRenderPending) return;
    isRenderPending = false;
    setTimeout(renderDockTabs);
  }

  window.addEventListener('mousedown', () => { isPointerDown = true; }, true);
  window.addEventListener('mouseup', releasePointer, true);
  window.addEventListener('dragend', releasePointer, true);
  window.addEventListener('blur', releasePointer);

  // --- Edge Dock Positioning & Collapse Management ---
  let currentDockSide = localStorage.getItem('win11_sticky_dock_side') || 'right';
  const btnToggleDockSide = document.getElementById('btn-toggle-dock-side');
  const dockGripHandle = document.getElementById('dock-grip-handle');
  const btnDockCollapse = document.getElementById('btn-dock-collapse');
  const dockExpandPill = document.getElementById('dock-expand-pill');
  const dockCollapseIcon = document.getElementById('dock-collapse-icon');
  const expandPillIcon = document.getElementById('expand-pill-icon');
  let isDockCollapsed = false;

  function applyDockSide(side) {
    currentDockSide = side;
    localStorage.setItem('win11_sticky_dock_side', side);
    document.body.classList.remove('dock-side-left', 'dock-side-right');
    document.body.classList.add(`dock-side-${side}`);
    if (winEdgeDock) {
      winEdgeDock.classList.remove('dock-left', 'dock-right');
      winEdgeDock.classList.add(`dock-${side}`);
      if (side === 'left') {
        winEdgeDock.style.setProperty('left', '0px', 'important');
        winEdgeDock.style.setProperty('right', 'auto', 'important');
        winEdgeDock.style.setProperty('align-items', 'flex-start', 'important');
      } else {
        winEdgeDock.style.setProperty('right', '0px', 'important');
        winEdgeDock.style.setProperty('left', 'auto', 'important');
        winEdgeDock.style.setProperty('align-items', 'flex-end', 'important');
      }
    }
    if (dockExpandPill) {
      dockExpandPill.classList.remove('dock-left', 'dock-right');
      dockExpandPill.classList.add(`dock-${side}`);
      if (side === 'left') {
        dockExpandPill.style.setProperty('left', '0px', 'important');
        dockExpandPill.style.setProperty('right', 'auto', 'important');
      } else {
        dockExpandPill.style.setProperty('right', '0px', 'important');
        dockExpandPill.style.setProperty('left', 'auto', 'important');
      }
    }
    if (btnToggleDockSide) {
      btnToggleDockSide.title = side === 'left' ? 'Move Dock to Right Edge' : 'Move Dock to Left Edge';
    }
    if (dockCollapseIcon) {
      dockCollapseIcon.innerHTML = side === 'left'
        ? '<polyline points="15 18 9 12 15 6"></polyline>'
        : '<polyline points="9 18 15 12 9 6"></polyline>';
    }
    if (expandPillIcon) {
      expandPillIcon.innerHTML = side === 'left'
        ? '<polyline points="9 18 15 12 9 6"></polyline>'
        : '<polyline points="15 18 9 12 15 6"></polyline>';
    }
  }

  function collapseDock() {
    isDockCollapsed = true;
    winEdgeDock.classList.add('collapsed');
    winEdgeDock.style.transform = '';
    hidePeekCard();
    if (dockExpandPill) dockExpandPill.classList.remove('hidden');
    refreshClickThroughSoon();
    appState.isDockCollapsed = true;
    saveAppState();
    playFluentSound('click');
  }

  function expandDock() {
    isDockCollapsed = false;
    winEdgeDock.classList.remove('collapsed');
    if (appState.dockTop) {
      winEdgeDock.style.transform = 'none';
    } else {
      winEdgeDock.style.transform = '';
    }
    if (dockExpandPill) dockExpandPill.classList.add('hidden');
    refreshClickThroughSoon();
    appState.isDockCollapsed = false;
    saveAppState();
    playFluentSound('click');
  }

  function toggleDockCollapse() {
    if (isDockCollapsed) {
      expandDock();
    } else {
      collapseDock();
    }
  }

  function setDockSide(side) {
    applyDockSide(side);
    hidePeekCard();
    saveAppState();
    playFluentSound('click');
    refreshClickThroughSoon();
  }

  function positionDock(top) {
    const maxTop = Math.max(10, window.innerHeight - winEdgeDock.offsetHeight - 10);
    winEdgeDock.style.top = `${Math.max(10, Math.min(top, maxTop))}px`;
    winEdgeDock.style.transform = 'none';
    winEdgeDock.classList.add('is-custom-top');
  }

  // Vertical dragging of the edge dock
  let isDraggingDock = false;
  let dockDragStartY = 0;
  let dockInitialTop = 0;

  if (dockGripHandle) {
    dockGripHandle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isDraggingDock = true;
      dockDragStartY = e.clientY;
      const rect = winEdgeDock.getBoundingClientRect();
      dockInitialTop = rect.top;
      document.body.style.userSelect = 'none';
    });

    // Double-click grip handle to reset to vertical center
    dockGripHandle.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      winEdgeDock.style.top = '50%';
      winEdgeDock.style.transform = 'translateY(-50%)';
      winEdgeDock.classList.remove('is-custom-top');
      appState.dockTop = null;
      saveAppState();
      playFluentSound('click');
    });
  }

  window.addEventListener('mousemove', (e) => {
    if (!isDraggingDock) return;
    e.preventDefault();
    positionDock(dockInitialTop + e.clientY - dockDragStartY);
  });

  window.addEventListener('mouseup', () => {
    if (!isDraggingDock) return;
    isDraggingDock = false;
    document.body.style.userSelect = '';
    const rect = winEdgeDock.getBoundingClientRect();
    appState.dockTop = Math.round(rect.top);
    saveAppState();
  });

  if (btnDockCollapse) {
    btnDockCollapse.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    btnDockCollapse.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      collapseDock();
    });
  }

  if (dockExpandPill) {
    dockExpandPill.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    dockExpandPill.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      expandDock();
    });
  }

  if (btnToggleDockSide) {
    btnToggleDockSide.addEventListener('click', (e) => {
      e.stopPropagation();
      setDockSide(currentDockSide === 'right' ? 'left' : 'right');
    });
  }

  // Global hotkey Ctrl + Alt + H to toggle dock collapse/expand
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'h' || e.key === 'H')) {
      e.preventDefault();
      toggleDockCollapse();
    }
  });

  // --- Sound Effects (Synthesized via Web Audio API - Zero External Dependencies) ---
  function playFluentSound(type = 'click') {
    if (!isSoundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'peek') {
        // Subtle slide whoosh
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.08);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'click') {
        // Windows subtle button tap
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.04);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'save') {
        // Crisp chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'delete') {
        // Low soft thud
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch (e) {
      // Audio context might be restricted before first gesture
    }
  }

  // Update UI indicators for mute/sound toggles
  function updateSoundUI() {
    const titleText = isSoundEnabled ? 'Sound is On (Click to Mute)' : 'Sound Muted (Click to Unmute)';

    if (btnDockSound) btnDockSound.title = titleText;
    if (dockIconSoundOff) dockIconSoundOff.classList.toggle('hidden', isSoundEnabled);
    if (dockIconSoundOn) dockIconSoundOn.classList.toggle('hidden', !isSoundEnabled);

    if (btnEditorSoundToggle) btnEditorSoundToggle.title = titleText;
    if (editorIconSoundOff) editorIconSoundOff.classList.toggle('hidden', isSoundEnabled);
    if (editorIconSoundOn) editorIconSoundOn.classList.toggle('hidden', !isSoundEnabled);

    if (btnSoundToggle) btnSoundToggle.title = titleText;
    if (iconSoundOn) iconSoundOn.classList.toggle('hidden', !isSoundEnabled);
    if (iconSoundOff) iconSoundOff.classList.toggle('hidden', isSoundEnabled);
  }

  function toggleSound(force) {
    if (typeof force === 'boolean') {
      isSoundEnabled = force;
    } else {
      isSoundEnabled = !isSoundEnabled;
    }
    localStorage.setItem('win11_sticky_sound_enabled', isSoundEnabled ? 'true' : 'false');
    updateSoundUI();
    if (isSoundEnabled) {
      playFluentSound('click');
    }
  }

  // --- App Session State (Ensures user returns to the exact same state after restart) ---
  let appState = {
    activeNoteId: null,
    editorPos: null,
    editorSize: null,
    isMaximized: false,
    scrollPos: 0,
    dockSide: currentDockSide,
    dockTop: null,
    isDockCollapsed: false,
    isSoundEnabled: isSoundEnabled,
    currentTagFilter: 'all',
    theme: 'dark',
    isAlwaysOnTop: true,
    displayId: null
  };

  function saveAppState() {
    try {
      appState.activeNoteId = currentEditingId;
      appState.dockSide = currentDockSide;
      appState.isDockCollapsed = isDockCollapsed;
      appState.isSoundEnabled = isSoundEnabled;
      appState.currentTagFilter = currentTagFilter;
      if (noteBodyInput) {
        appState.scrollPos = noteBodyInput.scrollTop;
      }
      const jsonStr = JSON.stringify(appState);
      localStorage.setItem('win11_sticky_app_state', jsonStr);
      if (window.electronAPI && window.electronAPI.saveStateToDisk) {
        window.electronAPI.saveStateToDisk(jsonStr);
      }
    } catch (e) {
      console.error('Failed to persist app state:', e);
    }
  }

  function loadAppState() {
    try {
      const stored = localStorage.getItem('win11_sticky_app_state');
      if (stored) {
        appState = { ...appState, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn('Failed to load local app state', e);
    }
  }

  let sessionRestored = false;

  function restorePreviousSession() {
    if (sessionRestored) return;
    sessionRestored = true;

    // 1. Restore sound setting
    if (typeof appState.isSoundEnabled === 'boolean') {
      isSoundEnabled = appState.isSoundEnabled;
      updateSoundUI();
    }

    // 2. Restore dock side
    if (appState.dockSide) {
      applyDockSide(appState.dockSide);
    } else {
      applyDockSide('right');
    }

    // 2b. Restore dock vertical position
    if (typeof appState.dockTop === 'number') positionDock(appState.dockTop);

    applyTheme(appState.theme);
    if (isElectron && !appState.isAlwaysOnTop) setAlwaysOnTop(false);

    // 2c. Restore collapsed state if user had collapsed it
    if (appState.isDockCollapsed) {
      collapseDock();
    }

    // 3. Restore tag filter
    if (appState.currentTagFilter && dockTagChips) {
      currentTagFilter = appState.currentTagFilter;
      renderDockTabs();
    }

    // 4. Restore editor window position if user had moved it
    if (appState.editorPos && typeof appState.editorPos.x === 'number' && typeof appState.editorPos.y === 'number') {
      const maxX = Math.max(50, window.innerWidth - 100);
      const maxY = Math.max(50, window.innerHeight - 100);
      const posX = Math.min(Math.max(10, appState.editorPos.x), maxX);
      const posY = Math.min(Math.max(10, appState.editorPos.y), maxY);

      editorWindow.classList.add('is-positioned');
      editorWindow.style.position = 'fixed';
      editorWindow.style.left = `${posX}px`;
      editorWindow.style.top = `${posY}px`;
      editorWindow.style.margin = '0';
      editorWindow.style.transform = 'none';
    }

    // 5. Restore custom size or maximized size
    if (appState.editorSize && typeof appState.editorSize.width === 'number' && typeof appState.editorSize.height === 'number') {
      editorWindow.style.width = `${appState.editorSize.width}px`;
      editorWindow.style.height = `${appState.editorSize.height}px`;
    }
    if (appState.isMaximized) {
      isMaximized = true;
      const maxW = Math.min(920, window.innerWidth - 40);
      const maxH = Math.min(720, window.innerHeight - 60);
      editorWindow.style.width = `${maxW}px`;
      editorWindow.style.height = `${maxH}px`;
    }

    // 6. RESTORE ACTIVE NOTE: If a note was open when quitting/restarting, reopen it immediately!
    if (appState.activeNoteId) {
      const noteToOpen = notes.find(n => n.id === appState.activeNoteId);
      if (noteToOpen) {
        openNoteEditor(noteToOpen.id);
        if (appState.scrollPos && noteBodyInput) {
          setTimeout(() => {
            noteBodyInput.scrollTop = appState.scrollPos;
          }, 80);
        }
      }
    }
  }

  // --- Storage Helpers ---
  function loadNotes() {
    loadAppState();
    try {
      const stored = localStorage.getItem('win11_sticky_notes_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          notes = parsed;
        } else {
          notes = JSON.parse(JSON.stringify(DEFAULT_NOTES));
        }
      } else {
        notes = JSON.parse(JSON.stringify(DEFAULT_NOTES));
      }
    } catch (e) {
      console.warn('Failed to load local notes, using defaults', e);
      notes = JSON.parse(JSON.stringify(DEFAULT_NOTES));
    }
    try {
      trash = JSON.parse(localStorage.getItem('win11_sticky_trash')) || [];
    } catch (e) {
      trash = [];
    }
    syncWithDisk();
  }

  /** In the desktop app the files on disk are the source of truth. */
  async function syncWithDisk() {
    if (window.electronAPI) {
      try {
        const diskNotes = await window.electronAPI.getNotesFromDisk();
        if (diskNotes) {
          notes = JSON.parse(diskNotes);
          localStorage.setItem('win11_sticky_notes_data', diskNotes);
        }
        trash = await window.electronAPI.getTrashFromDisk();
        const diskState = await window.electronAPI.getStateFromDisk();
        if (diskState) appState = { ...appState, ...JSON.parse(diskState) };
      } catch (err) {
        console.warn('Disk sync error:', err);
      }
    }
    isDiskReady = true;
    renderDockTabs();
    restorePreviousSession();
    checkReminders();
  }

  /** Resolves to true once the notes are safely stored, and tells the user when they are not. */
  async function saveNotes() {
    try {
      const jsonStr = JSON.stringify(notes);
      localStorage.setItem('win11_sticky_notes_data', jsonStr);

      // SAFETY GUARD: NEVER write to physical disk before disk read is complete!
      if (!isDiskReady) return false;

      if (window.electronAPI) {
        const result = await window.electronAPI.saveNotesToDisk(jsonStr);
        if (!result.success) throw new Error(result.error);
      }
      return true;
    } catch (e) {
      console.error('Failed to persist notes to storage', e);
      updateSaveStatus('Not saved!', true);
      showEditorSaveToast('Could not save to disk. Copy your text before closing.');
      return false;
    }
  }

  // --- Format Relative Time ---
  function formatRelativeTime(timestamp) {
    const diff = Date.now() - timestamp;
    if (diff < 1000 * 60) return 'Saved · just now';
    if (diff < 1000 * 60 * 60) {
      const mins = Math.floor(diff / (1000 * 60));
      return `Updated ${mins}m ago`;
    }
    const hrs = Math.floor(diff / (1000 * 60 * 60));
    if (hrs < 24) return `Updated ${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `Updated ${days}d ago`;
    return `Updated ${new Date(timestamp).toLocaleDateString()}`;
  }

  // --- Render Functions ---

  // --- Notes That Follow Apps ---
  // undefined: not known (no note uses it, or the browser demo), null: no app in front
  let activeApp;
  let isShowingAllApps = false;
  let isWatchingApps = null;

  /** False when a note belongs to an app that isn't in front right now. */
  function isInActiveApp(note) {
    return !note.app || activeApp === undefined || isShowingAllApps || note.app.exe === activeApp;
  }

  /** Windows is only asked which app is in front while some note needs to know. */
  function updateAppWatching() {
    const needed = isElectron && isDiskReady && notes.some(n => n.app);
    if (needed === isWatchingApps) return;
    isWatchingApps = needed;
    if (!needed) activeApp = undefined;
    if (isElectron) window.electronAPI.watchActiveApp(needed);
  }

  function onActiveAppChanged(exe) {
    if (!isWatchingApps) return;
    activeApp = exe;
    isShowingAllApps = false;
    const peeked = notes.find(n => n.id === activePeekId);
    if (peeked && !isInActiveApp(peeked)) hidePeekCard();
    renderDockTabsSafely();
    refreshClickThroughSoon();
  }

  function renderOtherAppsPill() {
    const pill = document.getElementById('btn-other-apps');
    const isFiltering = searchQuery || currentTagFilter !== 'all';
    const elsewhere = activeApp === undefined || isFiltering ? 0 : notes.filter(n => n.app && n.app.exe !== activeApp).length;
    pill.classList.toggle('hidden', !elsewhere);
    pill.textContent = isShowingAllApps ? 'Less' : `+${elsewhere}`;
    pill.title = isShowingAllApps ? 'Hide notes that belong to other apps'
      : `${elsewhere} note${elsewhere === 1 ? ' belongs' : 's belong'} to other apps. Click to show.`;
  }

  function getVisibleNotes() {
    const isFiltering = searchQuery || (currentTagFilter && currentTagFilter !== 'all');
    const matches = notes.filter(n => {
      if (!isFiltering && !isInActiveApp(n)) return false; // searching always looks everywhere
      const matchesSearch = !searchQuery || (
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
      const matchesTag = (currentTagFilter === 'all' || !currentTagFilter) ? true : (n.tag === currentTagFilter);
      return matchesSearch && matchesTag;
    });
    // Notes for the app in front come first
    const isForActiveApp = n => !!(n.app && activeApp && n.app.exe === activeApp);
    return [...matches.filter(isForActiveApp), ...matches.filter(n => !isForActiveApp(n))];
  }

  // 1. Render Edge Docked Tabs
  function renderDockTabs() {
    dockTabList.innerHTML = '';
    edgeStackIndicator.innerHTML = '';

    updateAppWatching();
    const filtered = getVisibleNotes();
    renderTagChips();
    renderOtherAppsPill();

    notesCountBadge.textContent = filtered.length;
    trayNoteCount.textContent = notes.length;

    filtered.forEach((note, index) => {
      // Create Dock Tab
      const tab = document.createElement('div');
      tab.className = `dock-tab-item theme-note-${note.color}`;
      tab.dataset.id = note.id;
      tab.setAttribute('aria-label', `${note.title}${note.tag && note.tag !== 'none' ? ' [' + note.tag.toUpperCase() + ']' : ''}`);

      if (keyboardNavIndex === index) {
        tab.classList.add('keyboard-focus');
      }

      if (note.isFavorite) {
        const star = document.createElement('div');
        star.className = 'dock-tab-favorite-dot';
        tab.appendChild(star);
      }

      if (note.tag && note.tag !== 'none') {
        const tagDot = document.createElement('div');
        tagDot.className = `dock-tab-tag-indicator ${note.tag}`;
        tab.appendChild(tagDot);
      }

      if (note.reminderAt) {
        const bell = document.createElement('div');
        bell.className = 'dock-tab-reminder';
        bell.textContent = '⏰';
        tab.appendChild(bell);
      }

      const label = document.createElement('span');
      label.className = 'dock-tab-label';
      // Truncate title for vertical presentation
      label.textContent = note.title.length > 9 ? note.title.slice(0, 8) + '..' : note.title;
      tab.appendChild(label);

      // Event listeners for hover slide-out peek
      tab.addEventListener('mouseenter', (e) => {
        keyboardNavIndex = index;
        document.querySelectorAll('.dock-tab-item').forEach(t => t.classList.remove('keyboard-focus'));
        handleTabMouseEnter(note, tab);
      });

      tab.addEventListener('mouseleave', () => {
        handleTabMouseLeave();
      });

      tab.addEventListener('click', () => {
        playFluentSound('click');
        hidePeekCard();
        openNoteEditor(note.id);
      });

      // HTML5 Drag & Drop Tab Reordering
      tab.setAttribute('draggable', 'true');
      tab.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', note.id);
        tab.classList.add('dragging');
      });

      tab.addEventListener('dragend', () => {
        tab.classList.remove('dragging');
      });

      tab.addEventListener('dragover', (e) => {
        e.preventDefault();
        tab.classList.add('drag-over');
      });

      tab.addEventListener('dragleave', () => {
        tab.classList.remove('drag-over');
      });

      tab.addEventListener('drop', (e) => {
        e.preventDefault();
        tab.classList.remove('drag-over');
        const sourceId = e.dataTransfer.getData('text/plain');
        if (!sourceId || sourceId === note.id) return;

        const fromIdx = notes.findIndex(n => n.id === sourceId);
        const toIdx = notes.findIndex(n => n.id === note.id);
        if (fromIdx !== -1 && toIdx !== -1) {
          const [moved] = notes.splice(fromIdx, 1);
          notes.splice(toIdx, 0, moved);
          saveNotes();
          renderDockTabs();
          playFluentSound('click');
        }
      });

      dockTabList.appendChild(tab);

      // Create Minimized Edge Indicator Dot
      const dot = document.createElement('div');
      dot.className = `indicator-dot theme-note-${note.color}`;
      edgeStackIndicator.appendChild(dot);
    });

    // Render Pinned notes
    renderPinnedNotes();
  }

  /** Adds filter chips for any extra tags in use, and highlights the active one. */
  function renderTagChips() {
    if (!dockTagChips) return;
    dockTagChips.querySelectorAll('.tag-chip.extra').forEach(chip => chip.remove());
    const known = [...dockTagChips.querySelectorAll('.tag-chip')].map(chip => chip.dataset.tag);
    const extra = new Set(notes.map(n => n.tag).filter(tag => tag && tag !== 'none' && !known.includes(tag)));
    if (currentTagFilter !== 'all' && !known.includes(currentTagFilter) && !extra.has(currentTagFilter)) currentTagFilter = 'all';
    extra.forEach(tag => {
      const chip = document.createElement('button');
      chip.className = 'tag-chip extra';
      chip.dataset.tag = tag;
      chip.textContent = tag[0].toUpperCase() + tag.slice(1);
      dockTagChips.appendChild(chip);
    });
    dockTagChips.querySelectorAll('.tag-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.tag === currentTagFilter);
    });
  }

  // 2. Render Pinned Desktop Notes
  function renderPinnedNotes() {
    pinnedNotesContainer.innerHTML = '';
    const pinned = notes.filter(n => n.isPinned && isInActiveApp(n));

    pinned.forEach(note => {
      const card = document.createElement('div');
      card.className = `pinned-note-card theme-note-${note.color}`;
      card.style.left = `${Math.max(10, Math.min(note.pinnedPos?.x ?? 100, window.innerWidth - 100))}px`;
      card.style.top = `${Math.max(10, Math.min(note.pinnedPos?.y ?? 100, window.innerHeight - 60))}px`;
      if (note.pinnedWidth && note.pinnedHeight) {
        card.style.width = `${note.pinnedWidth}px`;
        card.style.height = `${note.pinnedHeight}px`;
      }
      card.dataset.id = note.id;

      card.innerHTML = `
        <div class="pinned-note-header">
          <span class="pinned-note-title">${Fmt.escapeHtml(note.title)}</span>
          <div class="pinned-note-actions">
            <button class="fluent-icon-btn small btn-unpin" title="Unpin to dock">📌</button>
            <button class="fluent-icon-btn small btn-open-edit" title="Edit">✎</button>
          </div>
        </div>
        <div class="pinned-note-content">${formatContentToHtml(note)}</div>
        <div class="pinned-resize-grip" title="Drag to resize pinned note">
          <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
            <circle cx="13" cy="13" r="1.3"/>
            <circle cx="9" cy="13" r="1.3"/>
            <circle cx="13" cy="9" r="1.3"/>
          </svg>
        </div>
      `;

      // Dragging functionality for desktop pinned notes
      setupNoteDrag(card, note);
      // Resizing functionality for desktop pinned notes
      setupPinnedNoteResize(card, note);

      card.querySelector('.pinned-note-content').addEventListener('click', (e) => {
        const checkLine = e.target.closest('.interactive-check');
        if (!checkLine || e.target.closest('a') || card.dataset.moved) return;
        toggleNoteCheck(note, Number(checkLine.dataset.lineIdx));
        renderPinnedNotes();
      });

      card.querySelector('.btn-unpin').addEventListener('click', (e) => {
        e.stopPropagation();
        note.isPinned = false;
        saveNotes();
        renderPinnedNotes();
        refreshClickThroughSoon();
      });

      card.querySelector('.btn-open-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        openNoteEditor(note.id);
      });

      pinnedNotesContainer.appendChild(card);
    });
  }

  // Simple Draggable Logic for Pinned Notes
  function setupNoteDrag(elem, note) {
    let isDragging = false;
    let startX = 0, startY = 0;
    let initialLeft = 0, initialTop = 0;

    elem.addEventListener('mousedown', (e) => {
      if (e.target.closest('button, a, .pinned-resize-grip')) return;
      delete elem.dataset.moved;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initialLeft = elem.offsetLeft;
      initialTop = elem.offsetTop;
      elem.style.zIndex = '20';

      const onMouseMove = (moveEvent) => {
        if (!isDragging) return;
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) > 4) elem.dataset.moved = 'yes';
        const newX = Math.max(10, Math.min(window.innerWidth - elem.offsetWidth - 10, initialLeft + dx));
        const newY = Math.max(10, Math.min(window.innerHeight - elem.offsetHeight - 10, initialTop + dy));
        elem.style.left = `${newX}px`;
        elem.style.top = `${newY}px`;
        note.pinnedPos = { x: newX, y: newY };
      };

      const onMouseUp = () => {
        if (isDragging) {
          isDragging = false;
          saveNotes();
          elem.style.zIndex = '10';
        }
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  // Resizing Logic for Pinned Notes
  function setupPinnedNoteResize(elem, note) {
    const grip = elem.querySelector('.pinned-resize-grip');
    if (!grip) return;

    grip.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      e.preventDefault();

      let startX = e.clientX;
      let startY = e.clientY;
      let startW = elem.offsetWidth;
      let startH = elem.offsetHeight;

      const onMouseMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        const newW = Math.max(200, Math.min(800, startW + dx));
        const newH = Math.max(140, Math.min(800, startH + dy));
        elem.style.width = `${newW}px`;
        elem.style.height = `${newH}px`;
        note.pinnedWidth = newW;
        note.pinnedHeight = newH;
      };

      const onMouseUp = () => {
        saveNotes();
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  // --- Peek Card Slide-Out Logic ---
  function handleTabMouseEnter(note, tabElement) {
    clearTimeout(peekHideTimeout);
    activePeekId = note.id;

    // Calculate position relative to tab
    const rect = tabElement.getBoundingClientRect();
    const peekTop = Math.max(60, Math.min(window.innerHeight - 340, rect.top - 16));

    if (currentDockSide === 'left') {
      const peekLeft = Math.round(rect.right + 10);
      peekCard.style.top = `${peekTop}px`;
      peekCard.style.setProperty('left', `${peekLeft}px`, 'important');
      peekCard.style.setProperty('right', 'auto', 'important');
      peekCard.style.setProperty('transform-origin', 'left center', 'important');
    } else {
      const peekRight = Math.max(42, window.innerWidth - rect.left + 10);
      peekCard.style.top = `${peekTop}px`;
      peekCard.style.setProperty('right', `${peekRight}px`, 'important');
      peekCard.style.setProperty('left', 'auto', 'important');
      peekCard.style.setProperty('transform-origin', 'right center', 'important');
    }

    // Populate peek content
    peekCategoryTag.className = 'peek-category-badge';
    if (note.tag && note.tag !== 'none') {
      const tagLabels = {
        work: '💼 WORK',
        personal: '🏠 PERSONAL',
        urgent: '⚡ URGENT',
        ideas: '💡 IDEAS'
      };
      peekCategoryTag.textContent = tagLabels[note.tag] || note.tag.toUpperCase();
      peekCategoryTag.classList.add(`tag-badge-${note.tag}`);
    } else {
      peekCategoryTag.textContent = note.title.toUpperCase();
    }
    peekTitle.textContent = note.title;
    peekBody.innerHTML = formatContentToHtml(note);
    peekTimestamp.textContent = note.reminderAt ? `⏰ ${describeReminder(note)}` : formatRelativeTime(note.updatedAt);
    if (note.app) peekTimestamp.textContent += ` · ${note.app.name}`;
    btnPeekPin.title = note.isPinned ? 'Unpin from Desktop' : 'Pin to Desktop';

    // Apply color theme to peek card
    peekCardInner.className = `fluent-peek-card theme-note-${note.color}`;

    // Highlight current tab
    document.querySelectorAll('.dock-tab-item').forEach(t => t.classList.remove('active-peek'));
    tabElement.classList.add('active-peek');

    // Show with animation
    peekCard.classList.remove('hidden');
    playFluentSound('peek');
  }

  function handleTabMouseLeave() {
    peekHideTimeout = setTimeout(() => {
      hidePeekCard();
    }, 280); // slight grace period so user can move into peek card
  }

  function hidePeekCard() {
    peekCard.classList.add('hidden');
    document.querySelectorAll('.dock-tab-item').forEach(t => {
      t.classList.remove('active-peek');
      t.classList.remove('keyboard-focus');
    });
    activePeekId = null;
    keyboardNavIndex = -1;
    refreshClickThroughSoon();
  }

  // Allow hover inside peek card without collapsing
  peekCard.addEventListener('mouseenter', () => {
    clearTimeout(peekHideTimeout);
  });

  peekCard.addEventListener('mouseleave', () => {
    handleTabMouseLeave();
  });

  // Peek Card Actions
  btnPeekPin.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activePeekId) return;
    const note = notes.find(n => n.id === activePeekId);
    if (note) {
      note.isPinned = !note.isPinned;
      saveNotes();
      renderPinnedNotes();
      btnPeekPin.title = note.isPinned ? 'Unpin from Desktop' : 'Pin to Desktop';
      playFluentSound('click');
    }
  });

  btnPeekEdit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activePeekId) return;
    const noteId = activePeekId;
    hidePeekCard();
    openNoteEditor(noteId);
  });

  if (btnPeekDelete) {
    btnPeekDelete.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!activePeekId) return;
      const noteId = activePeekId;
      deleteNoteById(noteId);
    });
  }

  peekCard.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    if (activePeekId) {
      const noteId = activePeekId;
      hidePeekCard();
      openNoteEditor(noteId);
    }
  });

  // --- Full Editor Modal Logic ---
  function setEditorFont(font) {
    noteBodyInput.classList.remove('font-clean', 'font-casual');
    noteBodyInput.classList.add(`font-${font}`);
    if (fontStyleLabel) fontStyleLabel.textContent = font === 'clean' ? 'Segoe UI' : 'Casual';
  }

  function openNoteEditor(noteId) {
    flushSave(); // keep unsaved text when switching straight from another note
    hidePeekCard();
    let note = notes.find(n => n.id === noteId);
    if (!note) {
      // Create new note
      note = createNewNote();
    }

    currentEditingId = note.id;
    appState.activeNoteId = note.id;
    saveAppState();

    // Set fields
    noteTitleInput.value = note.title;
    const tag = note.tag || 'none';
    noteTagSelect.querySelectorAll('.extra').forEach(opt => opt.remove());
    if (![...noteTagSelect.options].some(opt => opt.value === tag)) {
      const opt = new Option(tag[0].toUpperCase() + tag.slice(1), tag);
      opt.className = 'extra';
      noteTagSelect.add(opt);
    }
    noteTagSelect.value = tag;
    setEditorContent(note.content, note.formats);
    setEditorFont(note.fontStyle || 'clean');
    updateReminderUI(note);
    updateAppUI(note);
    closeEditorPopovers();

    if (note.updatedAt) {
      const timeStr = new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      updateSaveStatus(`Saved · ${timeStr}`);
    } else {
      updateSaveStatus('Saved · now');
    }
    updateCharCount();
    updateFavoriteUI(note.isFavorite);

    // Apply color to editor window
    applyEditorColor(note.color);

    // Update active swatch
    paletteSwatches.forEach(swatch => {
      if (swatch.dataset.color === note.color) {
        swatch.classList.add('active');
      } else {
        swatch.classList.remove('active');
      }
    });

    // Restore size preference for this specific note or default
    if (note.customSize && note.customSize.width && note.customSize.height) {
      editorWindow.style.width = `${note.customSize.width}px`;
      editorWindow.style.height = `${note.customSize.height}px`;
    } else if (appState.editorSize && appState.editorSize.width && appState.editorSize.height) {
      editorWindow.style.width = `${appState.editorSize.width}px`;
      editorWindow.style.height = `${appState.editorSize.height}px`;
    } else {
      editorWindow.style.width = '460px';
      editorWindow.style.height = '420px';
    }

    editorOverlay.classList.remove('hidden');
    refreshClickThrough();
    setEditorSelection(endOfEditor());
  }

  function applyEditorColor(colorKey) {
    editorWindow.className = `fluent-window theme-note-${colorKey}${editorWindow.classList.contains('is-positioned') ? ' is-positioned' : ''}`;
  }

  function closeNoteEditor() {
    if (!editorOverlay.classList.contains('hidden')) {
      flushSave(); // Save any and all unsaved changes immediately!
      playFluentSound('save');
      editorOverlay.classList.add('hidden');
      currentEditingId = null;
      appState.activeNoteId = null;
      saveAppState();
      renderDockTabs();
      refreshClickThroughSoon();
    }
  }

  function createNewNote(fields = {}) {
    const colors = ['yellow', 'peach', 'coral', 'rose', 'lilac', 'lavender', 'blue', 'seafoam', 'mint', 'pistachio', 'vanilla', 'slate'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: 'Untitled note',
      content: '',
      color: randomColor,
      tag: (currentTagFilter !== 'all' && currentTagFilter) ? currentTagFilter : 'none',
      isFavorite: false,
      isPinned: false,
      pinnedPos: { x: 200, y: 150 },
      fontStyle: 'clean',
      updatedAt: Date.now(),
      ...fields
    };
    notes.unshift(newNote);
    saveNotes();
    renderDockTabs();
    return newNote;
  }

  // --- Deleting, Undo & Trash (deleted notes are kept for 30 days) ---
  const TRASH_DAYS = 30;
  let trash = [];
  let undoAction = null;
  let undoToastTimeout = null;

  function saveTrash() {
    const json = JSON.stringify(trash);
    localStorage.setItem('win11_sticky_trash', json);
    if (!window.electronAPI) return;
    window.electronAPI.saveTrashToDisk(json).then(result => {
      if (!result.success) console.error('Could not save deleted notes:', result.error);
    });
  }

  function deleteNoteById(idToDelete) {
    if (idToDelete && idToDelete === currentEditingId) applyEditorToNote(); // keep the latest text
    const index = notes.findIndex(n => n.id === idToDelete);
    if (index === -1) return;
    const [note] = notes.splice(index, 1);
    playFluentSound('delete');

    trash.unshift({ note, index, deletedAt: Date.now() });
    saveTrash();

    // If currently editing this note in full editor, close it
    if (currentEditingId === idToDelete) {
      currentEditingId = null;
      editorOverlay.classList.add('hidden');
    }
    hidePeekCard();
    saveNotes();
    saveAppState();
    renderDockTabs();
    checkReminders();
    showUndoToast(`"${note.title}" deleted`, () => restoreFromTrash(note.id));
    refreshClickThroughSoon();
  }

  function deleteCurrentNote() {
    deleteNoteById(currentEditingId);
  }

  function restoreFromTrash(noteId) {
    const at = trash.findIndex(item => item.note.id === noteId);
    if (at === -1) return;
    const [item] = trash.splice(at, 1);
    if (!notes.some(n => n.id === noteId)) {
      notes.splice(Math.min(item.index || 0, notes.length), 0, item.note);
    }
    // Save the note before removing it from the trash file, so it always exists in one of them
    saveNotes();
    saveTrash();
    renderDockTabs();
    checkReminders();
    playFluentSound('save');
  }

  /** Shows a short message. Without an `undo` action the Undo button is hidden. */
  function showUndoToast(msg, undo = null) {
    const toast = document.getElementById('undo-toast');
    undoAction = undo;
    document.getElementById('btn-undo-delete').classList.toggle('hidden', !undo);
    document.getElementById('undo-toast-message').textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(undoToastTimeout);
    undoToastTimeout = setTimeout(hideUndoToast, 6000);
  }

  function hideUndoToast() {
    clearTimeout(undoToastTimeout);
    document.getElementById('undo-toast').classList.add('hidden');
    refreshClickThroughSoon();
  }

  function runUndo() {
    const undo = undoAction;
    undoAction = null;
    hideUndoToast();
    if (undo) undo();
  }

  // --- Interactive Note Editor Canvas ---
  // The page is a view of a small line model (see note-format.js). Structural edits such as
  // Enter, paste and formatting change the model and redraw, so nothing on screen goes unsaved.
  const Fmt = window.NoteFormat;

  function getBulletSymbol(indent = 0) {
    return ['•', '◦', '▪'][indent] || '–';
  }

  function createCheckboxButtonHtml(isChecked) {
    return `<button type="button" class="editor-checkbox-btn" contenteditable="false" aria-label="Toggle task" title="${isChecked ? 'Click to uncheck' : 'Click to tick'}"><svg class="checkbox-svg" viewBox="0 0 16 16" width="15" height="15"><rect class="checkbox-box" x="1" y="1" width="14" height="14" rx="1.5" stroke="currentColor" stroke-width="1.6" fill="none"/><polyline class="checkbox-tick" points="3 8 6.5 12 13 3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button>`;
  }

  function editorLineHtml(line) {
    const text = Fmt.runsToHtml(line.runs) || '<br>';
    const indent = line.indent > 0 ? ` data-indent="${line.indent}"` : '';
    if (line.type === 'check') {
      return `<div class="editor-line checklist-item${line.checked ? ' checked' : ''}"${indent} data-type="check" data-checked="${line.checked}">${createCheckboxButtonHtml(line.checked)}<span class="editor-line-text${line.checked ? ' strike' : ''}">${text}</span></div>`;
    }
    if (line.type === 'bullet') {
      return `<div class="editor-line bullet-item"${indent} data-type="bullet"><span class="editor-bullet-dot" contenteditable="false">${getBulletSymbol(line.indent)}</span><span class="editor-line-text">${text}</span></div>`;
    }
    return `<div class="editor-line text-item" data-type="text"><span class="editor-line-text">${text}</span></div>`;
  }

  const STYLE_TAGS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's' };
  const BLOCK_TAGS = /^(DIV|P|LI|UL|OL|PRE|BLOCKQUOTE|H[1-6])$/;

  /** Reads whatever is in the editor into line models, including markup the browser itself inserted. */
  function readLines(root) {
    const lines = [];
    let cur = null;          // line being filled, or null when the next content starts a new one
    let pendingBreak = false; // a break only becomes a line once something follows it

    const startLine = meta => {
      cur = Fmt.makeLine(meta.type, '', { indent: meta.indent, checked: meta.checked });
      lines.push(cur);
      pendingBreak = false;
    };
    const ready = meta => {
      if (!cur || pendingBreak) startLine(meta);
    };

    const walk = (node, flags, meta) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.data.split('\n').forEach((part, i) => {
          if (i > 0) {
            ready(meta);
            pendingBreak = true;
          }
          if (part) {
            ready(meta);
            cur.runs.push({ t: part, f: flags });
          }
        });
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
      if (node.tagName === 'BR') {
        ready(meta);
        pendingBreak = true;
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE && node.getAttribute('contenteditable') === 'false') return;

      const isLine = node.classList && node.classList.contains('editor-line');
      const isBlock = isLine || BLOCK_TAGS.test(node.tagName || '') ||
        (node.classList && node.classList.contains('editor-line-text'));
      if (isLine) {
        meta = {
          type: node.dataset.type || 'text',
          indent: parseInt(node.dataset.indent || '0', 10),
          checked: node.dataset.checked === 'true'
        };
      }
      const flag = STYLE_TAGS[node.tagName];
      if (flag && !flags.includes(flag)) flags += flag;

      if (isBlock && cur && (cur.runs.length || pendingBreak)) cur = null;
      if (isLine) {
        if (cur) lines.pop();
        startLine(meta);
      }
      node.childNodes.forEach(child => walk(child, flags, meta));
      if (isBlock) {
        cur = null;
        pendingBreak = false;
      }
    };

    root.childNodes.forEach(node => walk(node, '', { type: 'text', indent: 0, checked: false }));
    lines.forEach(line => {
      line.runs = Fmt.mergeRuns(line.runs.map(r => ({ t: r.t, f: ['b', 'i', 'u', 's'].filter(x => r.f.includes(x)).join('') })));
    });
    return lines;
  }

  function readEditor() {
    const lines = readLines(noteBodyInput);
    return lines.length ? lines : [Fmt.makeLine('text', '')];
  }

  function positionOf(container, offset) {
    const range = document.createRange();
    range.setStart(noteBodyInput, 0);
    range.setEnd(container, offset);
    const holder = document.createElement('div');
    holder.appendChild(range.cloneContents());
    const lines = readLines(holder);
    if (!lines.length) return { line: 0, off: 0 };
    return { line: lines.length - 1, off: Fmt.textOf(lines[lines.length - 1]).length };
  }

  /** Current selection as { start, end } line positions, or null when it is outside the editor. */
  function getEditorSelection() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    if (!noteBodyInput.contains(range.startContainer) || !noteBodyInput.contains(range.endContainer)) return null;
    const last = readEditor().length - 1;
    const clamp = p => (p.line > last ? { line: last, off: 0 } : p);
    const start = clamp(positionOf(range.startContainer, range.startOffset));
    const end = range.collapsed ? { ...start } : clamp(positionOf(range.endContainer, range.endOffset));
    return { start, end };
  }

  function domPoint(pos) {
    const line = noteBodyInput.children[Math.min(pos.line, noteBodyInput.children.length - 1)];
    const span = line && line.querySelector('.editor-line-text');
    if (!span) return [noteBodyInput, 0];
    const walker = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
    let left = pos.off;
    let node = walker.nextNode();
    if (!node) return [span, 0];
    while (left > node.data.length) {
      left -= node.data.length;
      const next = walker.nextNode();
      if (!next) return [node, node.data.length];
      node = next;
    }
    return [node, left];
  }

  function setEditorSelection(start, end = start) {
    noteBodyInput.focus();
    window.getSelection().setBaseAndExtent(...domPoint(start), ...domPoint(end));
    const line = noteBodyInput.children[end.line];
    if (line) line.scrollIntoView({ block: 'nearest' });
  }

  const endOfEditor = () => {
    const model = readEditor();
    const line = model.length - 1;
    return { line, off: Fmt.textOf(model[line]).length };
  };

  function updateEditorPlaceholder(model) {
    noteBodyInput.classList.toggle('is-empty', model.length === 1 && model[0].type === 'text' && !Fmt.textOf(model[0]));
  }

  function renderEditor(model) {
    noteBodyInput.innerHTML = model.map(editorLineHtml).join('');
    updateEditorPlaceholder(model);
    updateCharCount();
  }

  /** True when the page still has exactly one clean element per line. */
  function isEditorTidy(model) {
    const rows = noteBodyInput.childNodes;
    return rows.length === model.length && model.every((line, i) => {
      const row = rows[i];
      if (!row.classList || !row.classList.contains('editor-line')) return false;
      const spans = row.querySelectorAll('.editor-line-text');
      return spans.length === 1 && spans[0].textContent === Fmt.textOf(line) &&
        row.textContent === (line.type === 'bullet' ? getBulletSymbol(line.indent) : '') + Fmt.textOf(line) &&
        !row.querySelector('.editor-line, div, p') &&
        (line.type !== 'check' || !!row.querySelector('.editor-checkbox-btn')) &&
        (line.type !== 'bullet' || !!row.querySelector('.editor-bullet-dot'));
    });
  }

  // Undo history. Redrawing lines resets the browser's own undo, so the editor keeps its own.
  let undoStack = [];
  let redoStack = [];
  let lastSnapshot = null;
  let lastTypedAt = 0;

  function resetEditorHistory() {
    undoStack = [];
    redoStack = [];
    lastTypedAt = 0;
    lastSnapshot = { model: readEditor(), sel: null };
  }

  function recordEdit(isTyping) {
    const model = readEditor();
    const now = Date.now();
    const changed = JSON.stringify(model) !== JSON.stringify(lastSnapshot.model);
    if (changed && !(isTyping && now - lastTypedAt < 700)) {
      undoStack.push(lastSnapshot);
      if (undoStack.length > 200) undoStack.shift();
    }
    if (changed) redoStack = [];
    lastTypedAt = isTyping ? now : 0;
    lastSnapshot = { model, sel: getEditorSelection() };
  }

  function stepHistory(from, to) {
    if (!from.length) return;
    to.push(lastSnapshot);
    lastSnapshot = from.pop();
    lastTypedAt = 0;
    renderEditor(lastSnapshot.model);
    const sel = lastSnapshot.sel || { start: endOfEditor(), end: endOfEditor() };
    setEditorSelection(sel.start, sel.end);
    triggerAutoSave();
  }

  /** Runs a model edit such as Fmt.enter on the current selection, then redraws and saves. */
  function editSelection(edit) {
    const sel = getEditorSelection() || { start: endOfEditor(), end: endOfEditor() };
    const result = edit(readEditor(), sel.start, sel.end);
    if (!result) return;
    renderEditor(result.model);
    setEditorSelection(result.sel, result.selEnd || result.sel);
    recordEdit(false);
    triggerAutoSave();
  }

  function getEditorContent() {
    return Fmt.serialize(readEditor()).content;
  }

  function setEditorContent(content, formats) {
    renderEditor(Fmt.parse(content, formats));
    resetEditorHistory();
  }

  let autoSaveTimeout = null;
  const clockText = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  /** Copies the open editor into its note. Returns true when something actually changed. */
  function applyEditorToNote() {
    clearTimeout(autoSaveTimeout);
    const note = notes.find(n => n.id === currentEditingId);
    if (!note) return false;
    const { content, formats } = Fmt.serialize(readEditor());
    const title = noteTitleInput.value.trim() || 'Untitled note';
    const tag = noteTagSelect ? noteTagSelect.value : note.tag;
    if (note.title === title && note.content === content && (note.tag || 'none') === tag &&
      JSON.stringify(note.formats || null) === JSON.stringify(formats)) return false;

    Object.assign(note, { title, content, tag, updatedAt: Date.now() });
    if (formats) note.formats = formats;
    else delete note.formats;
    return true;
  }

  /** Saves the open note. Resolves to false if it could not be written. */
  async function flushSave() {
    if (!currentEditingId) return true;
    if (!applyEditorToNote()) {
      if (saveStatusIndicator.classList.contains('saving')) updateSaveStatus('Saved');
      return true;
    }
    renderDockTabsSafely();
    updateCharCount();
    const ok = await saveNotes();
    if (ok) updateSaveStatus(`Saved · ${clockText()}`);
    return ok;
  }

  function triggerAutoSave() {
    if (!currentEditingId) return;
    updateSaveStatus('Saving...', true);
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(async () => {
      if (await flushSave()) playFluentSound('save');
    }, 250);
  }

  let editorToastTimeout = null;
  function showEditorSaveToast(msg) {
    if (!editorSaveToast || !editorSaveToastText) return;
    editorSaveToastText.textContent = msg;
    editorSaveToast.classList.remove('hidden');
    clearTimeout(editorToastTimeout);
    editorToastTimeout = setTimeout(() => {
      editorSaveToast.classList.add('hidden');
    }, 2200);
  }

  let saveFeedbackTimeout = null;
  async function manualSaveNote() {
    if (!currentEditingId) return;
    if (!await flushSave()) return;
    playFluentSound('save');

    const timeStr = clockText();
    updateSaveStatus(`Saved · ${timeStr}`);

    if (btnManualSaveBottom) {
      btnManualSaveBottom.classList.add('saved-flash');
      const textSpan = btnManualSaveBottom.querySelector('#bottom-save-text');
      if (textSpan) textSpan.textContent = '✓ Saved to Disk!';
    }

    showEditorSaveToast(`Saved to disk at ${timeStr}`);

    clearTimeout(saveFeedbackTimeout);
    saveFeedbackTimeout = setTimeout(() => {
      if (btnManualSaveBottom) {
        btnManualSaveBottom.classList.remove('saved-flash');
        const textSpan = btnManualSaveBottom.querySelector('#bottom-save-text');
        if (textSpan) textSpan.textContent = 'Save Note (Ctrl+S)';
      }
    }, 2000);
  }

  if (noteTagSelect) {
    noteTagSelect.addEventListener('change', () => {
      if (!currentEditingId) return;
      const note = notes.find(n => n.id === currentEditingId);
      if (!note) return;
      note.tag = noteTagSelect.value;
      note.updatedAt = Date.now();
      saveNotes();
      renderDockTabs();
      playFluentSound('save');
    });
  }

  function updateSaveStatus(text, isSaving = false) {
    if (!saveStatusIndicator) return;
    const textElem = saveStatusIndicator.querySelector('.status-text');
    if (textElem) {
      textElem.textContent = text;
    } else {
      saveStatusIndicator.textContent = text;
    }
    if (isSaving) {
      saveStatusIndicator.classList.add('saving');
    } else {
      saveStatusIndicator.classList.remove('saving');
    }
  }

  function updateCharCount() {
    if (!noteCharCount) return;
    const text = getEditorContent();
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    noteCharCount.textContent = `${lines.length} items · ${text.length} chars`;
  }

  function updateFavoriteUI(isFav) {
    if (isFav) {
      iconStarOutline.classList.add('hidden');
      iconStarFilled.classList.remove('hidden');
    } else {
      iconStarOutline.classList.remove('hidden');
      iconStarFilled.classList.add('hidden');
    }
  }

  // --- Click to Tick/Untick Checkbox & Route Cursor on Line Click ---
  noteBodyInput.addEventListener('click', (e) => {
    const checkBtn = e.target.closest('.editor-checkbox-btn');
    if (checkBtn) {
      e.preventDefault();
      e.stopPropagation();
      const line = checkBtn.closest('.checklist-item');
      const checked = line.dataset.checked !== 'true';
      line.classList.toggle('checked', checked);
      line.dataset.checked = String(checked);
      line.querySelector('.editor-line-text').classList.toggle('strike', checked);
      recordEdit(false);
      playFluentSound('click');
      triggerAutoSave();
      return;
    }
    // Clicking beside or below the text puts the caret at the end of that line
    const line = e.target.closest('.editor-line');
    if (line && !e.target.closest('.editor-line-text')) {
      const idx = [...noteBodyInput.children].indexOf(line);
      const model = readEditor();
      if (model[idx]) setEditorSelection({ line: idx, off: Fmt.textOf(model[idx]).length });
    } else if (e.target === noteBodyInput && window.getSelection().isCollapsed) {
      setEditorSelection(endOfEditor());
    }
  });

  // --- Formatting Toolbar Actions ---
  function applyInlineFormat(flag, command) {
    const sel = getEditorSelection();
    if (sel && (sel.start.line !== sel.end.line || sel.start.off !== sel.end.off)) {
      editSelection((model, start, end) => Fmt.toggleFlag(model, start, end, flag));
    } else {
      // Nothing selected: the browser applies the style to whatever is typed next
      noteBodyInput.focus();
      document.execCommand(command, false, null);
    }
    playFluentSound('click');
  }

  function applyLineType(type) {
    editSelection((model, start, end) => Fmt.toggleType(model, start, end, type));
    playFluentSound('click');
  }

  [
    [btnFormatBold, () => applyInlineFormat('b', 'bold')],
    [btnFormatItalic, () => applyInlineFormat('i', 'italic')],
    [btnFormatUnderline, () => applyInlineFormat('u', 'underline')],
    [btnFormatStrike, () => applyInlineFormat('s', 'strikeThrough')],
    [btnFormatBullet, () => applyLineType('bullet')],
    [btnFormatCheck, () => applyLineType('check')]
  ].forEach(([btn, action]) => {
    btn.addEventListener('mousedown', e => e.preventDefault()); // keep the text selected
    btn.addEventListener('click', action);
  });

  if (btnFontStyle) {
    btnFontStyle.addEventListener('click', () => {
      if (!currentEditingId) return;
      const note = notes.find(n => n.id === currentEditingId);
      if (!note) return;

      note.fontStyle = (note.fontStyle === 'casual') ? 'clean' : 'casual';
      setEditorFont(note.fontStyle);
      saveNotes();
      playFluentSound('click');
    });
  }

  // Copy note
  document.getElementById('btn-copy-note').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getEditorContent());
      showEditorSaveToast('Copied to clipboard');
      playFluentSound('save');
    } catch (err) {
      showEditorSaveToast('Could not copy this note');
    }
  });

  // Export note as Markdown
  document.getElementById('btn-export-note').addEventListener('click', () => {
    if (!currentEditingId) return;
    const title = noteTitleInput.value.trim() || 'Untitled note';
    const markdown = `# ${title}\n\n${Fmt.toMarkdown(readEditor())}\n`;
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[\\/:*?"<>|]+/g, '_')}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    playFluentSound('save');
  });

  // Input listeners
  noteTitleInput.addEventListener('input', triggerAutoSave);
  noteTitleInput.addEventListener('blur', () => flushSave());
  noteBodyInput.addEventListener('blur', () => flushSave());

  window.addEventListener('beforeunload', () => {
    // The page is about to go away, so this save has to finish before we return
    if (!applyEditorToNote() || !isDiskReady) return;
    const json = JSON.stringify(notes);
    localStorage.setItem('win11_sticky_notes_data', json);
    if (window.electronAPI) window.electronAPI.saveNotesBeforeExit(json);
  });

  // --- Typing ---
  noteBodyInput.addEventListener('beforeinput', (e) => {
    if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') {
      e.preventDefault();
      return;
    }
    if (e.isComposing || !e.cancelable) return;
    const isInsert = e.inputType === 'insertText';
    if (!isInsert && !e.inputType.startsWith('delete')) return;
    const sel = getEditorSelection();
    const multiLine = sel && sel.start.line !== sel.end.line;
    if (multiLine || (isInsert && /[\r\n]/.test(e.data || ''))) {
      e.preventDefault();
      editSelection((model, start, end) => Fmt.insertText(model, start, end, isInsert ? e.data || '' : ''));
    }
  });

  function tidyAfterInput() {
    const model = readEditor();
    const sel = getEditorSelection();
    const changed = !isEditorTidy(model);

    // Typing "[ ] ", "[]" or "- " at the start of a line turns it into a checkbox or bullet
    const line = sel && model[sel.start.line];
    if (line && line.type !== 'check') {
      const text = Fmt.textOf(line);
      const parsed = Fmt.parseLine(text);
      const typedMarker = text.slice(0, sel.start.off) === text.slice(0, text.length - Fmt.textOf(parsed).length);
      if (typedMarker && parsed.type !== 'text' && parsed.type !== line.type) {
        const removed = text.length - Fmt.textOf(parsed).length;
        const cut = Fmt.deleteRange(model, { line: sel.start.line, off: 0 }, { line: sel.start.line, off: removed }).model;
        Object.assign(cut[sel.start.line], { type: parsed.type, checked: parsed.checked, indent: line.indent || parsed.indent });
        renderEditor(cut);
        setEditorSelection({ line: sel.start.line, off: 0 });
        return;
      }
    }
    // The space typed right after a marker such as "[]" belongs to the marker, not the text
    if (line && line.type !== 'text' && sel.start.off === 1 && /^\s/.test(Fmt.textOf(line))) {
      const at = { line: sel.start.line, off: 0 };
      renderEditor(Fmt.deleteRange(model, at, sel.start).model);
      setEditorSelection(at);
      return;
    }
    if (changed) {
      renderEditor(model);
      if (sel) setEditorSelection(sel.start, sel.end);
    } else {
      updateEditorPlaceholder(model);
      updateCharCount();
    }
  }

  noteBodyInput.addEventListener('input', (e) => {
    if (!e.isComposing) {
      tidyAfterInput();
      recordEdit(true);
    }
    triggerAutoSave();
  });
  noteBodyInput.addEventListener('compositionend', () => {
    tidyAfterInput();
    recordEdit(true);
  });

  noteBodyInput.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain').replace(/\r?\n$/, '');
    if (text) editSelection((model, start, end) => Fmt.insertText(model, start, end, text));
  });

  noteBodyInput.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const ctrl = (e.ctrlKey || e.metaKey) && !e.altKey;
    const key = e.key.toLowerCase();

    if (ctrl && (key === 'z' || key === 'y')) {
      e.preventDefault();
      if (key === 'y' || e.shiftKey) stepHistory(redoStack, undoStack);
      else stepHistory(undoStack, redoStack);
    } else if (ctrl && !e.shiftKey && ['b', 'i', 'u'].includes(key)) {
      e.preventDefault();
      applyInlineFormat(key, { b: 'bold', i: 'italic', u: 'underline' }[key]);
    } else if (ctrl && e.shiftKey && (e.code === 'Digit8' || key === 'c')) {
      e.preventDefault();
      applyLineType(key === 'c' ? 'check' : 'bullet');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      editSelection((model, start, end) => Fmt.indentLines(model, start, end, e.shiftKey ? -1 : 1));
    } else if (e.key === 'Enter' && !ctrl) {
      e.preventDefault();
      editSelection(Fmt.enter);
    } else if (e.key === 'Backspace') {
      const sel = getEditorSelection();
      if (sel && sel.start.off === 0 && sel.end.off === 0 && sel.start.line === sel.end.line) {
        e.preventDefault();
        editSelection((model, start) => Fmt.backspaceAtStart(model, start.line));
      }
    } else if (e.key === 'Delete') {
      const sel = getEditorSelection();
      const model = sel && readEditor();
      if (sel && sel.start.line === sel.end.line && sel.start.off === sel.end.off &&
        sel.end.off === Fmt.textOf(model[sel.end.line]).length) {
        e.preventDefault();
        if (sel.end.line < model.length - 1) {
          editSelection((m, start) => Fmt.deleteRange(m, start, { line: start.line + 1, off: 0 }));
        }
      }
    }
  });

  // Palette Swatches selection
  paletteSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      const color = swatch.dataset.color;
      if (!currentEditingId) return;
      const note = notes.find(n => n.id === currentEditingId);
      if (!note) return;

      note.color = color;
      applyEditorColor(color);

      paletteSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');

      saveNotes();
      renderDockTabs();
      playFluentSound('click');
    });
  });

  // Toggle Favorite
  btnFavoriteNote.addEventListener('click', () => {
    if (!currentEditingId) return;
    const note = notes.find(n => n.id === currentEditingId);
    if (!note) return;

    note.isFavorite = !note.isFavorite;
    updateFavoriteUI(note.isFavorite);
    saveNotes();
    renderDockTabs();
    playFluentSound('click');
  });

  // Toggle Pin inside modal
  if (btnPinNote) {
    btnPinNote.addEventListener('click', () => {
      if (!currentEditingId) return;
      const note = notes.find(n => n.id === currentEditingId);
      if (!note) return;

      note.isPinned = !note.isPinned;
      saveNotes();
      renderPinnedNotes();
      playFluentSound('click');
    });
  }

  // Windows Caption buttons & Manual Save buttons
  if (btnCaptionMinimize) btnCaptionMinimize.addEventListener('click', closeNoteEditor);
  if (btnCaptionClose) btnCaptionClose.addEventListener('click', closeNoteEditor);
  if (btnCloseNote) btnCloseNote.addEventListener('click', closeNoteEditor);
  if (btnDeleteNote) btnDeleteNote.addEventListener('click', deleteCurrentNote);

  if (btnManualSaveBottom) {
    btnManualSaveBottom.addEventListener('click', (e) => {
      e.preventDefault();
      manualSaveNote();
    });
  }

  // Global Ctrl + S / Cmd + S keyboard shortcut to instantly save
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      if (currentEditingId) {
        manualSaveNote();
      }
    }
  });

  // --- Maximize & Size Presets Management ---
  let isMaximized = false;
  let preMaxState = null;

  function toggleMaximizeEditor() {
    isMaximized = !isMaximized;
    appState.isMaximized = isMaximized;

    if (isMaximized) {
      const rect = editorWindow.getBoundingClientRect();
      preMaxState = {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
        isPositioned: editorWindow.classList.contains('is-positioned')
      };

      const maxW = Math.min(920, window.innerWidth - 40);
      const maxH = Math.min(720, window.innerHeight - 60);
      editorWindow.style.width = `${maxW}px`;
      editorWindow.style.height = `${maxH}px`;

      // Center the maximized window
      editorWindow.classList.add('is-positioned');
      editorWindow.style.position = 'fixed';
      editorWindow.style.left = `${Math.max(20, Math.round((window.innerWidth - maxW) / 2))}px`;
      editorWindow.style.top = `${Math.max(20, Math.round((window.innerHeight - maxH) / 2))}px`;
      editorWindow.style.margin = '0';
      editorWindow.style.transform = 'none';

      if (btnCaptionMaximize) {
        btnCaptionMaximize.title = 'Restore Previous Size';
      }
    } else {
      if (preMaxState) {
        editorWindow.style.width = `${preMaxState.width}px`;
        editorWindow.style.height = `${preMaxState.height}px`;
        if (preMaxState.isPositioned) {
          editorWindow.style.left = `${preMaxState.left}px`;
          editorWindow.style.top = `${preMaxState.top}px`;
        } else {
          recenterEditor();
        }
      } else {
        editorWindow.style.width = '460px';
        editorWindow.style.height = '420px';
        recenterEditor();
      }

      if (btnCaptionMaximize) {
        btnCaptionMaximize.title = 'Maximize / Restore Size';
      }
    }

    const finalRect = editorWindow.getBoundingClientRect();
    appState.editorSize = { width: Math.round(finalRect.width), height: Math.round(finalRect.height) };
    if (editorWindow.classList.contains('is-positioned')) {
      appState.editorPos = { x: Math.round(finalRect.left), y: Math.round(finalRect.top) };
    }
    saveAppState();
    playFluentSound('click');
  }

  if (btnCaptionMaximize) {
    btnCaptionMaximize.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximizeEditor();
    });
  }

  // --- Size Presets Flyout Menu ---
  const sizePresets = {
    compact: { width: 380, height: 340 },
    standard: { width: 460, height: 420 },
    large: { width: 640, height: 520 },
    wide: { width: 760, height: 440 },
    spacious: { width: 840, height: 640 }
  };

  function updateActiveSizePresetUI(width, height) {
    let matchedKey = null;
    for (const [key, dims] of Object.entries(sizePresets)) {
      if (Math.abs(dims.width - width) < 25 && Math.abs(dims.height - height) < 25) {
        matchedKey = key;
        break;
      }
    }
    document.querySelectorAll('.size-preset-btn[data-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === matchedKey);
    });
  }

  function applySizePreset(presetKey) {
    const preset = sizePresets[presetKey];
    if (!preset) return;

    editorWindow.style.width = `${preset.width}px`;
    editorWindow.style.height = `${preset.height}px`;

    // Ensure within screen bounds
    const rect = editorWindow.getBoundingClientRect();
    if (rect.right > window.innerWidth - 10 || rect.bottom > window.innerHeight - 10) {
      const newLeft = Math.max(10, Math.min(rect.left, window.innerWidth - preset.width - 10));
      const newTop = Math.max(10, Math.min(rect.top, window.innerHeight - preset.height - 10));
      editorWindow.classList.add('is-positioned');
      editorWindow.style.position = 'fixed';
      editorWindow.style.left = `${newLeft}px`;
      editorWindow.style.top = `${newTop}px`;
    }

    appState.editorSize = { width: preset.width, height: preset.height };
    if (editorWindow.classList.contains('is-positioned')) {
      const finalRect = editorWindow.getBoundingClientRect();
      appState.editorPos = { x: Math.round(finalRect.left), y: Math.round(finalRect.top) };
    }
    isMaximized = false;
    appState.isMaximized = false;
    saveAppState();

    if (currentEditingId) {
      const note = notes.find(n => n.id === currentEditingId);
      if (note) {
        note.customSize = { width: preset.width, height: preset.height };
        saveNotes();
      }
    }

    updateActiveSizePresetUI(preset.width, preset.height);
    if (editorSizePopover) editorSizePopover.classList.add('hidden');
    playFluentSound('click');
  }

  if (btnEditorSizePresets && editorSizePopover) {
    btnEditorSizePresets.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = editorSizePopover.classList.contains('hidden');
      if (isHidden) {
        const curW = editorWindow.offsetWidth;
        const curH = editorWindow.offsetHeight;
        updateActiveSizePresetUI(curW, curH);
        editorSizePopover.classList.remove('hidden');
        playFluentSound('click');
      } else {
        editorSizePopover.classList.add('hidden');
      }
    });

    document.querySelectorAll('.size-preset-btn[data-preset]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        applySizePreset(btn.dataset.preset);
      });
    });

    if (btnResetNoteSize) {
      btnResetNoteSize.addEventListener('click', (e) => {
        e.stopPropagation();
        applySizePreset('standard');
        recenterEditor();
      });
    }

    // Close size popover when clicking anywhere else
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#editor-size-popover') && !e.target.closest('#btn-editor-size-presets')) {
        editorSizePopover.classList.add('hidden');
      }
    });
  }

  // --- 8-Direction Drag-to-Resize Handles & Corner Grip Logic ---
  let isResizingEditor = false;
  let resizeDir = '';
  let resizeStartX = 0;
  let resizeStartY = 0;
  let resizeStartWidth = 0;
  let resizeStartHeight = 0;
  let resizeStartLeft = 0;
  let resizeStartTop = 0;

  function startResizeEditor(e, dir) {
    e.preventDefault();
    e.stopPropagation();

    isResizingEditor = true;
    resizeDir = dir;
    resizeStartX = e.clientX;
    resizeStartY = e.clientY;

    const rect = editorWindow.getBoundingClientRect();
    resizeStartWidth = rect.width;
    resizeStartHeight = rect.height;
    resizeStartLeft = rect.left;
    resizeStartTop = rect.top;

    editorWindow.classList.add('is-positioned');
    editorWindow.style.position = 'fixed';
    editorWindow.style.left = `${rect.left}px`;
    editorWindow.style.top = `${rect.top}px`;
    editorWindow.style.margin = '0';
    editorWindow.style.transform = 'none';
    editorWindow.style.transition = 'none';

    document.body.style.userSelect = 'none';
  }

  // Bind 8 edge/corner resize handles
  editorWindow.querySelectorAll('.win-resize-edge, .win-resize-corner').forEach(handle => {
    handle.addEventListener('mousedown', (e) => {
      startResizeEditor(e, handle.dataset.dir);
    });
  });

  // Bind visible corner resize grip
  if (editorResizeGrip) {
    editorResizeGrip.addEventListener('mousedown', (e) => {
      startResizeEditor(e, 'se');
    });
  }

  // --- Draggable Editor Window (Smooth, Precision 1:1 Pixel Dragging) ---
  let isDraggingEditor = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  const editorCaptionBar = document.getElementById('editor-caption-bar');
  const editorMicrobar = document.querySelector('.win-editor-microbar');

  function startEditorDrag(e) {
    // Don't initiate drag on buttons, inputs, select, caption dots, or resize handles
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.caption-dot') || e.target.closest('select') || e.target.closest('.win-save-badge') || e.target.closest('.win-resize-edge') || e.target.closest('.win-resize-corner') || e.target.closest('.win-resize-grip') || e.target.closest('.editor-size-popover')) {
      return;
    }
    isDraggingEditor = true;
    const rect = editorWindow.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;

    editorWindow.classList.add('is-positioned');
    editorWindow.style.position = 'fixed';
    editorWindow.style.left = `${rect.left}px`;
    editorWindow.style.top = `${rect.top}px`;
    editorWindow.style.margin = '0';
    editorWindow.style.transform = 'none';
    editorWindow.style.transition = 'none';

    document.body.style.userSelect = 'none';
  }

  function recenterEditor() {
    editorWindow.classList.remove('is-positioned');
    editorWindow.style.position = '';
    editorWindow.style.left = '';
    editorWindow.style.top = '';
    editorWindow.style.margin = '';
    editorWindow.style.transform = '';
    appState.editorPos = null;
    saveAppState();
    playFluentSound('click');
  }

  if (editorCaptionBar) {
    editorCaptionBar.title = 'Drag to move · Double-click to maximize/restore';
    editorCaptionBar.addEventListener('mousedown', startEditorDrag);

    // Double-click titlebar to toggle maximize / restore
    editorCaptionBar.addEventListener('dblclick', (e) => {
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.caption-dot') || e.target.closest('.win-save-badge')) return;
      toggleMaximizeEditor();
    });
  }

  if (editorMicrobar) {
    editorMicrobar.addEventListener('mousedown', startEditorDrag);
    editorMicrobar.addEventListener('dblclick', (e) => {
      if (e.target.closest('button') || e.target.closest('select')) return;
      recenterEditor();
    });
  }

  window.addEventListener('mousemove', (e) => {
    // 1. Handle Window Resizing
    if (isResizingEditor) {
      e.preventDefault();
      const dx = e.clientX - resizeStartX;
      const dy = e.clientY - resizeStartY;

      const minW = 320;
      const maxW = Math.max(minW, window.innerWidth - 20);
      const minH = 260;
      const maxH = Math.max(minH, window.innerHeight - 20);

      let newW = resizeStartWidth;
      let newH = resizeStartHeight;
      let newLeft = resizeStartLeft;
      let newTop = resizeStartTop;

      // Handle Horizontal Resize
      if (resizeDir.includes('e')) {
        newW = Math.min(maxW, Math.max(minW, resizeStartWidth + dx));
      } else if (resizeDir.includes('w')) {
        newW = Math.min(maxW, Math.max(minW, resizeStartWidth - dx));
        newLeft = resizeStartLeft + (resizeStartWidth - newW);
        if (newLeft < 10) {
          newLeft = 10;
          newW = resizeStartLeft + resizeStartWidth - 10;
        }
      }

      // Handle Vertical Resize
      if (resizeDir.includes('s')) {
        newH = Math.min(maxH, Math.max(minH, resizeStartHeight + dy));
      } else if (resizeDir.includes('n')) {
        newH = Math.min(maxH, Math.max(minH, resizeStartHeight - dy));
        newTop = resizeStartTop + (resizeStartHeight - newH);
        if (newTop < 10) {
          newTop = 10;
          newH = resizeStartTop + resizeStartHeight - 10;
        }
      }

      editorWindow.style.width = `${Math.round(newW)}px`;
      editorWindow.style.height = `${Math.round(newH)}px`;
      if (resizeDir.includes('w')) {
        editorWindow.style.left = `${Math.round(newLeft)}px`;
      }
      if (resizeDir.includes('n')) {
        editorWindow.style.top = `${Math.round(newTop)}px`;
      }
      return;
    }

    // 2. Handle Window Dragging
    if (!isDraggingEditor) return;
    e.preventDefault();

    let newX = e.clientX - dragOffsetX;
    let newY = e.clientY - dragOffsetY;

    const minX = 10;
    const maxX = Math.max(10, window.innerWidth - editorWindow.offsetWidth - 10);
    const minY = 10;
    const maxY = Math.max(10, window.innerHeight - 80);

    newX = Math.max(minX, Math.min(newX, maxX));
    newY = Math.max(minY, Math.min(newY, maxY));

    editorWindow.style.left = `${newX}px`;
    editorWindow.style.top = `${newY}px`;
  });

  window.addEventListener('mouseup', () => {
    // 1. Finish Resizing
    if (isResizingEditor) {
      isResizingEditor = false;
      document.body.style.userSelect = '';
      editorWindow.style.transition = '';

      const rect = editorWindow.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);

      appState.editorSize = { width: w, height: h };
      appState.editorPos = { x: Math.round(rect.left), y: Math.round(rect.top) };
      isMaximized = false;
      appState.isMaximized = false;
      saveAppState();

      if (currentEditingId) {
        const note = notes.find(n => n.id === currentEditingId);
        if (note) {
          note.customSize = { width: w, height: h };
          saveNotes();
        }
      }
      return;
    }

    // 2. Finish Dragging
    if (!isDraggingEditor) return;
    isDraggingEditor = false;
    document.body.style.userSelect = '';
    editorWindow.style.transition = '';

    const rect = editorWindow.getBoundingClientRect();
    appState.editorPos = { x: Math.round(rect.left), y: Math.round(rect.top) };
    saveAppState();
  });

  // --- Search Filter ---
  notesSearchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderDockTabs();
  });

  // --- FAB Add Note Button ---
  btnAddNote.addEventListener('click', () => {
    playFluentSound('click');
    const note = createNewNote();
    openNoteEditor(note.id);
  });

  // --- Dismiss Instruction Badge ---
  btnDismissBadge.addEventListener('click', () => {
    instructionBadge.classList.add('hidden');
  });

  // --- Wallpaper Switcher ---
  const WALLPAPERS = ['wallpaper-bloom-dark', 'wallpaper-bloom-light', 'wallpaper-minimal-slate'];
  let currentWallpaperIndex = 0;

  btnWallpaperToggle.addEventListener('click', () => {
    currentWallpaperIndex = (currentWallpaperIndex + 1) % WALLPAPERS.length;
    document.body.className = document.body.className
      .replace(/wallpaper-[a-z-]+/g, '')
      .trim() + ' ' + WALLPAPERS[currentWallpaperIndex];
    playFluentSound('click');
  });

  // --- Windows Dark / Light Theme Switcher ---
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(theme) {
    const isDark = theme === 'system' ? systemDark.matches : theme !== 'light';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.body.classList.toggle('theme-dark', isDark);
    document.body.classList.toggle('theme-light', !isDark);
    iconThemeDark.classList.toggle('hidden', !isDark);
    iconThemeLight.classList.toggle('hidden', isDark);
    const [from, to] = isDark ? ['light', 'dark'] : ['dark', 'light'];
    document.body.classList.replace(`wallpaper-bloom-${from}`, `wallpaper-bloom-${to}`);
  }

  function setTheme(theme) {
    appState.theme = theme;
    applyTheme(theme);
    saveAppState();
    playFluentSound('click');
  }

  systemDark.addEventListener('change', () => applyTheme(appState.theme));
  btnThemeToggle.addEventListener('click', () => {
    setTheme(document.body.classList.contains('theme-dark') ? 'light' : 'dark');
  });

  // --- Always On Top ---
  function setAlwaysOnTop(isOnTop) {
    appState.isAlwaysOnTop = isOnTop;
    const btnDockPin = document.getElementById('btn-dock-pin');
    btnDockPin.classList.toggle('active', isOnTop);
    btnDockPin.title = isOnTop ? 'Always On Top: Pinned (Click to unpin)' : 'Always On Top: Unpinned (Click to pin)';
    if (isElectron) window.electronAPI.setAlwaysOnTop(isOnTop);
    saveAppState();
  }

  // --- Audio Toggle ---
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => toggleSound());
  }
  if (btnDockSound) {
    btnDockSound.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSound();
    });
  }
  if (btnEditorSoundToggle) {
    btnEditorSoundToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSound();
    });
  }

  // --- Reset Sample Data ---
  btnResetDemo.addEventListener('click', () => {
    if (confirm('Reset to the sample sticky notes?')) {
      notes = JSON.parse(JSON.stringify(DEFAULT_NOTES));
      saveNotes();
      renderDockTabs();
      playFluentSound('click');
    }
  });

  // --- Taskbar Sticky App Button ---
  taskbarStickyApp.addEventListener('click', () => {
    playFluentSound('click');
    // Open the first note or create a new one
    if (notes.length > 0) {
      openNoteEditor(notes[0].id);
    } else {
      const note = createNewNote();
      openNoteEditor(note.id);
    }
  });

  // --- Live Windows 11 Taskbar Clock ---
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const formattedHours = hours.toString().padStart(2, '0');

    clockTime.textContent = `${formattedHours}:${minutes} ${ampm}`;

    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();
    clockDate.textContent = `${month}/${day}/${year}`;
  }

  // --- Keyboard Shortcuts & Arrow Key Navigation ---
  function activateTabByIndex(index, visibleNotes) {
    if (!visibleNotes || visibleNotes.length === 0) return;
    const note = visibleNotes[index];
    if (!note) return;

    // Remove keyboard focus from all tabs
    document.querySelectorAll('.dock-tab-item').forEach(t => t.classList.remove('keyboard-focus'));

    // Find matching tab DOM element
    const tabs = dockTabList.querySelectorAll('.dock-tab-item');
    const targetTab = tabs[index];
    if (targetTab) {
      targetTab.classList.add('keyboard-focus');
      handleTabMouseEnter(note, targetTab);
      targetTab.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      playFluentSound('peek');
    }
  }

  window.addEventListener('keydown', (e) => {
    // Ctrl + N: New Note
    if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      const note = createNewNote();
      openNoteEditor(note.id);
      return;
    }

    // Escape: Close Editor or Peek Card or Search
    if (e.key === 'Escape') {
      closePanels();
      closeQuickCapture();
      if (dockSearchPopup) dockSearchPopup.classList.add('hidden');
      closeNoteEditor();
      hidePeekCard();
      return;
    }

    // Ctrl + F: Focus Search
    if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      openSearch();
      return;
    }

    // Keyboard Arrow Navigation (↑ / ↓) through Docked Tabs
    const isEditorOpen = !editorOverlay.classList.contains('hidden');
    const isInField = e.target.closest && e.target.closest('.fluent-panel');

    if (!isEditorOpen && !isInField) {
      const visibleNotes = getVisibleNotes();
      if (visibleNotes.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          keyboardNavIndex = (keyboardNavIndex + 1) % visibleNotes.length;
          activateTabByIndex(keyboardNavIndex, visibleNotes);
          return;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          keyboardNavIndex = (keyboardNavIndex <= 0) ? visibleNotes.length - 1 : keyboardNavIndex - 1;
          activateTabByIndex(keyboardNavIndex, visibleNotes);
          return;
        } else if (e.key === 'Enter' && (activePeekId || keyboardNavIndex !== -1)) {
          e.preventDefault();
          const targetId = activePeekId || (visibleNotes[keyboardNavIndex] && visibleNotes[keyboardNavIndex].id);
          if (targetId) {
            hidePeekCard();
            openNoteEditor(targetId);
            playFluentSound('click');
          }
          return;
        }
      }
    }
  });

  // --- Helpers ---
  function formatContentToHtml(note) {
    if (!note.content) return '<span style="opacity:0.5; font-style:italic">Empty note...</span>';
    return Fmt.parse(note.content, note.formats).map((line, idx) => {
      const text = Fmt.runsToLinkedHtml(line.runs);
      if (line.type === 'text') return `<div>${text || '<br>'}</div>`;
      const indent = line.indent > 0 ? ` style="margin-left: ${line.indent * 16}px;"` : '';
      if (line.type === 'bullet') {
        return `<div class="peek-bullet-line"${indent}><span class="peek-bullet-dot">${getBulletSymbol(line.indent)}</span><span>${text}</span></div>`;
      }
      return `<div class="peek-bullet-line interactive-check${line.checked ? ' checked' : ''}"${indent} data-line-idx="${idx}" title="Click to ${line.checked ? 'uncheck' : 'check'}"><span class="peek-check-box">${line.checked ? '☑' : '☐'}</span><span class="peek-check-text">${text}</span></div>`;
    }).join('');
  }

  function toggleNoteCheck(note, lineIdx) {
    const isOpen = note.id === currentEditingId;
    if (isOpen) applyEditorToNote();
    note.content = Fmt.toggleCheck(note.content, lineIdx);
    note.updatedAt = Date.now();
    if (isOpen) {
      // The same note is open beside the preview: show the tick there too, or it would be overwritten
      renderEditor(Fmt.parse(note.content, note.formats));
      recordEdit(false);
    }
    saveNotes();
    playFluentSound('click');
  }

  // Allow checking off items directly inside the peek card
  peekBody.addEventListener('click', (e) => {
    const checkLine = e.target.closest('.interactive-check');
    if (!checkLine || e.target.closest('a')) return;
    e.stopPropagation(); // prevent opening editor when toggling an item
    const note = notes.find(n => n.id === activePeekId);
    if (!note) return;
    toggleNoteCheck(note, Number(checkLine.dataset.lineIdx));
    peekBody.innerHTML = formatContentToHtml(note);
    renderPinnedNotes();
  });

  // --- Native Desktop Widget Integration ---
  const isWidgetParam = new URLSearchParams(window.location.search).get('mode') === 'widget';
  const isNativeWidget = isElectron || isWidgetParam || window.location.protocol === 'file:';
  const btnWidgetToggle = document.getElementById('btn-widget-toggle');

  const btnDockExit = document.getElementById('btn-dock-exit');
  const btnDockSearch = document.getElementById('btn-dock-search');
  const dockSearchPopup = document.getElementById('dock-search-popup');
  const dockSearchInput = document.getElementById('dock-search-input');
  const btnDockSearchClose = document.getElementById('btn-dock-search-close');

  function openSearch() {
    if (isDockCollapsed) expandDock();
    dockSearchPopup.classList.remove('hidden');
    dockSearchInput.focus();
    dockSearchInput.select();
  }

  function setupNativeWidgetMode() {
    if (isElectron) {
      window.electronAPI.onToggleCollapse(toggleDockCollapse);
      window.electronAPI.onToggleDockSide(() => setDockSide(currentDockSide === 'right' ? 'left' : 'right'));
      window.electronAPI.onSearchTrigger(() => {
        closeNoteEditor();
        openSearch();
      });
      window.electronAPI.onSettingsTrigger(openSettings);
      window.electronAPI.onQuickCaptureTrigger(openQuickCapture);
      window.electronAPI.onClipTrigger(saveClip);
      window.electronAPI.onActiveAppChanged(onActiveAppChanged);
    }

    // Dock search popover
    if (btnDockSearch && dockSearchPopup && dockSearchInput) {
      btnDockSearch.addEventListener('click', () => {
        if (dockSearchPopup.classList.contains('hidden')) openSearch();
        else dockSearchPopup.classList.add('hidden');
      });

      dockSearchInput.addEventListener('keydown', (e) => {
        // Enter opens the first match unless the arrow keys picked another one
        const [first] = getVisibleNotes();
        if (e.key !== 'Enter' || !first || activePeekId || keyboardNavIndex !== -1) return;
        e.preventDefault();
        e.stopPropagation();
        openNoteEditor(first.id);
      });

      dockSearchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        renderDockTabs();
      });

      if (dockTagChips) {
        dockTagChips.addEventListener('click', (e) => {
          const chip = e.target.closest('.tag-chip');
          if (!chip) return;
          playFluentSound('click');
          dockTagChips.querySelectorAll('.tag-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          currentTagFilter = chip.dataset.tag || 'all';
          keyboardNavIndex = -1;
          renderDockTabs();
        });
      }

      if (btnDockSearchClose) {
        btnDockSearchClose.addEventListener('click', () => {
          dockSearchPopup.classList.add('hidden');
          dockSearchInput.value = '';
          searchQuery = '';
          currentTagFilter = 'all';
          if (dockTagChips) {
            dockTagChips.querySelectorAll('.tag-chip').forEach(c => c.classList.remove('active'));
            const allChip = dockTagChips.querySelector('[data-tag="all"]');
            if (allChip) allChip.classList.add('active');
          }
          renderDockTabs();
        });
      }
    }

    // Exit widget button
    if (btnDockExit) {
      btnDockExit.addEventListener('click', () => {
        if (window.electronAPI && window.electronAPI.quitApp) {
          window.electronAPI.quitApp();
        } else {
          window.close();
        }
      });
    }

    document.getElementById('btn-dock-pin').addEventListener('click', (e) => {
      e.stopPropagation();
      setAlwaysOnTop(!appState.isAlwaysOnTop);
      playFluentSound('click');
    });

    if (isNativeWidget) {
      document.body.classList.add('native-widget-mode');

      if (isElectron) {
        window.electronAPI.onNewNoteTrigger(() => {
          const note = createNewNote();
          openNoteEditor(note.id);
        });

        if (window.electronAPI.onToggleSoundTrigger) {
          window.electronAPI.onToggleSoundTrigger(() => {
            toggleSound();
          });
        }

      }
    } else {
      // Browser mode: Widget Mode button toggles transparent desktop overlay
      if (btnWidgetToggle) {
        btnWidgetToggle.addEventListener('click', () => {
          const isWidget = document.body.classList.toggle('native-widget-mode');
          if (isWidget) {
            createBrowserExitPill();
          } else {
            removeBrowserExitPill();
          }
        });
      }
    }
  }

  function createBrowserExitPill() {
    if (document.getElementById('browser-widget-exit')) return;
    const pill = document.createElement('button');
    pill.id = 'browser-widget-exit';
    pill.className = 'widget-exit-pill';
    pill.innerHTML = `✕ Exit Widget Mode`;
    pill.addEventListener('click', () => {
      document.body.classList.remove('native-widget-mode');
      removeBrowserExitPill();
    });
    document.body.appendChild(pill);
  }

  function removeBrowserExitPill() {
    const pill = document.getElementById('browser-widget-exit');
    if (pill) pill.remove();
  }

  // Wire Undo Delete Button & Dismiss
  const btnUndoDelete = document.getElementById('btn-undo-delete');
  const btnToastDismiss = document.getElementById('btn-toast-dismiss');
  if (btnUndoDelete) {
    btnUndoDelete.addEventListener('click', () => {
      runUndo();
    });
  }
  if (btnToastDismiss) {
    btnToastDismiss.addEventListener('click', hideUndoToast);
  }

  // --- Keyboard Shortcuts ---
  window.addEventListener('keydown', (e) => {
    // Ctrl + Shift + Q: Exit widget
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'q') {
      e.preventDefault();
      if (btnDockExit) btnDockExit.click();
    }
  });

  // --- Reminders ---
  const reminderPopover = document.getElementById('reminder-popover');
  const reminderInput = document.getElementById('reminder-input');
  const reminderStack = document.getElementById('reminder-stack');
  const btnReminder = document.getElementById('btn-reminder');
  const reminderRepeat = document.getElementById('reminder-repeat');
  const appPopover = document.getElementById('app-popover');
  let shownReminders = '';

  function formatReminder(time) {
    return new Date(time).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function toLocalInputValue(time) {
    const d = new Date(time);
    return new Date(time - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function reminderPreset(key) {
    const d = new Date();
    if (key === 'hour') return d.getTime() + 60 * 60 * 1000;
    if (key === 'evening') {
      d.setHours(18, 0, 0, 0);
      if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
      return d.getTime();
    }
    d.setDate(d.getDate() + (key === 'week' ? 7 : 1));
    d.setHours(9, 0, 0, 0);
    return d.getTime();
  }

  const REPEAT_LABELS = { daily: 'every day', weekdays: 'weekdays', weekly: 'every week', monthly: 'every month' };

  function describeReminder({ reminderAt, reminderRepeat }) {
    return formatReminder(reminderAt) + (reminderRepeat ? `, ${REPEAT_LABELS[reminderRepeat]}` : '');
  }

  function closeEditorPopovers(except) {
    [editorSizePopover, reminderPopover, appPopover].forEach(popover => {
      if (popover !== except) popover.classList.add('hidden');
    });
  }

  function updateReminderUI(note) {
    reminderRepeat.value = note.reminderRepeat || '';
    btnReminder.classList.toggle('active', !!note.reminderAt);
    btnReminder.title = note.reminderAt ? `Reminder: ${describeReminder(note)}` : 'Remind me';
    document.getElementById('btn-reminder-clear').classList.toggle('hidden', !note.reminderAt);
    reminderInput.value = toLocalInputValue(note.reminderAt || reminderPreset('hour'));
  }

  /** The note fields for a reminder. Monthly ones remember their day, for months that are too short. */
  function reminderFields(time, repeat, day) {
    const fields = { reminderAt: time };
    if (repeat) fields.reminderRepeat = repeat;
    if (repeat === 'monthly') fields.reminderDay = day || new Date(time).getDate();
    return fields;
  }

  function setReminder(noteId, time, repeat) {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    for (const field of ['reminderAt', 'reminderRepeat', 'reminderDay', 'reminderBase']) delete note[field];
    if (time) Object.assign(note, reminderFields(time, repeat));
    onReminderChanged(note);
  }

  /** Clears a due reminder, or moves a repeating one to its next time. */
  function finishReminder(noteId) {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    if (!note.reminderRepeat) {
      setReminder(noteId, null);
      return;
    }
    const base = note.reminderBase || note.reminderAt;
    delete note.reminderBase;
    note.reminderAt = window.QuickParse.nextRepeat(base, note.reminderRepeat, Date.now(), note.reminderDay);
    onReminderChanged(note);
  }

  function snoozeReminder(noteId) {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    // A repeating reminder keeps its original time, so snoozing once doesn't shift every later one
    if (note.reminderRepeat) note.reminderBase = note.reminderBase || note.reminderAt;
    note.reminderAt = Date.now() + 10 * 60 * 1000;
    onReminderChanged(note);
  }

  function onReminderChanged(note) {
    saveNotes();
    renderDockTabs();
    if (note.id === currentEditingId) updateReminderUI(note);
    checkReminders();
  }

  /** Shows a card for every reminder that is due. It stays until answered, even across restarts. */
  function checkReminders() {
    if (!isDiskReady) return;
    const due = notes.filter(n => n.reminderAt && n.reminderAt <= Date.now());
    const key = due.map(n => n.id + n.reminderAt).join();
    if (key === shownReminders) return;
    const isNew = due.some(n => !shownReminders.includes(n.id + n.reminderAt));
    shownReminders = key;

    reminderStack.innerHTML = due.map(n => `
      <div class="fluent-toast reminder-card" role="alert" data-id="${Fmt.escapeHtml(n.id)}">
        <div class="reminder-text"><strong>⏰ ${Fmt.escapeHtml(n.title)}</strong><span>${formatReminder(n.reminderAt)}</span></div>
        <button class="toast-action-btn" data-action="open">Open</button>
        <button class="panel-btn" data-action="snooze">Snooze 10 min</button>
        <button class="panel-btn" data-action="dismiss">Dismiss</button>
      </div>`).join('');
    if (isNew) {
      if (isElectron) window.electronAPI.showWindow();
      playFluentSound('save');
    }
    refreshClickThroughSoon();
  }

  reminderStack.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const id = button.closest('.reminder-card').dataset.id;
    if (button.dataset.action === 'snooze') snoozeReminder(id);
    else finishReminder(id);
    if (button.dataset.action === 'open') openNoteEditor(id);
  });

  btnReminder.addEventListener('click', (e) => {
    e.stopPropagation();
    closeEditorPopovers(reminderPopover);
    reminderPopover.classList.toggle('hidden');
  });
  btnEditorSizePresets.addEventListener('click', () => closeEditorPopovers(editorSizePopover));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.editor-size-popover')) closeEditorPopovers();
  });
  reminderRepeat.addEventListener('change', () => {
    // Changes a reminder that is already set; otherwise it applies to the time picked next
    const note = notes.find(n => n.id === currentEditingId);
    if (!note || !note.reminderAt) return;
    setReminder(note.id, note.reminderBase || note.reminderAt, reminderRepeat.value);
    showEditorSaveToast(`⏰ ${describeReminder(note)}`);
  });
  reminderPopover.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || !currentEditingId) return;
    let time = null;
    if (button.dataset.remind === 'custom') {
      time = new Date(reminderInput.value).getTime();
      if (!(time > Date.now())) {
        showEditorSaveToast('Pick a time in the future');
        return;
      }
    } else if (button.dataset.remind) {
      time = reminderPreset(button.dataset.remind);
    }
    const repeat = time ? reminderRepeat.value : '';
    setReminder(currentEditingId, time, repeat);
    reminderPopover.classList.add('hidden');
    showEditorSaveToast(time ? `⏰ ${describeReminder({ reminderAt: time, reminderRepeat: repeat })}` : 'Reminder removed');
  });

  // --- Attaching a Note to an App ---
  const btnNoteApp = document.getElementById('btn-note-app');
  const appList = document.getElementById('app-list');
  let openApps = [];

  function updateAppUI(note) {
    btnNoteApp.classList.toggle('active', !!note.app);
    btnNoteApp.title = note.app ? `Shows only with ${note.app.name}` : 'Show only with an app';
  }

  function renderAppList(note) {
    const current = note.app ? note.app.exe : '';
    const choices = openApps.some(a => a.exe === current) || !note.app ? openApps : [note.app, ...openApps];
    appList.innerHTML = [{ exe: '', name: 'Always' }, ...choices].map(a =>
      `<button class="size-preset-btn${a.exe === current ? ' active' : ''}" data-exe="${Fmt.escapeHtml(a.exe)}">${a.exe ? 'With ' : ''}${Fmt.escapeHtml(a.name)}</button>`).join('');
  }

  btnNoteApp.classList.toggle('hidden', !isElectron);
  btnNoteApp.addEventListener('click', async (e) => {
    e.stopPropagation();
    closeEditorPopovers(appPopover);
    if (!appPopover.classList.toggle('hidden')) {
      openApps = await window.electronAPI.listOpenApps();
      const note = notes.find(n => n.id === currentEditingId);
      if (note) renderAppList(note);
    }
  });
  appList.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    const note = notes.find(n => n.id === currentEditingId);
    if (!button || !note) return;
    const chosen = [...openApps, note.app].find(a => a && a.exe === button.dataset.exe);
    if (chosen) note.app = { exe: chosen.exe, name: chosen.name };
    else delete note.app;
    saveNotes();
    updateAppUI(note);
    renderDockTabs();
    closeEditorPopovers();
    showEditorSaveToast(chosen ? `Shows only with ${chosen.name}` : 'Always shows');
  });
  document.getElementById('btn-other-apps').addEventListener('click', () => {
    isShowingAllApps = !isShowingAllApps;
    renderDockTabs();
    refreshClickThroughSoon();
  });

  // --- Quick Capture ---
  const quickCapture = document.getElementById('quick-capture');
  const quickInput = document.getElementById('quick-input');
  const quickReminder = document.getElementById('quick-reminder');
  let ignoreQuickReminder = false;
  let lastClip = null;

  /** Uses the first line that says something as the title. */
  function titleFrom(text) {
    const line = text.split('\n').map(raw => Fmt.textOf(Fmt.parseLine(raw)).trim()).find(Boolean) || 'Untitled note';
    return line.length > 80 ? `${line.slice(0, 79)}…` : line;
  }

  function findQuickReminder() {
    return ignoreQuickReminder ? null : window.QuickParse.parseReminder(quickInput.value);
  }

  function updateQuickCapture() {
    if (!quickInput.value.trim()) ignoreQuickReminder = false;
    const found = findQuickReminder();
    quickReminder.classList.toggle('hidden', !found);
    if (found) quickReminder.firstElementChild.textContent = `⏰ ${describeReminder({ reminderAt: found.time, reminderRepeat: found.repeat })}`;
    quickInput.style.height = 'auto';
    quickInput.style.height = `${Math.min(quickInput.scrollHeight, 160)}px`;
  }

  function openQuickCapture() {
    quickCapture.classList.remove('hidden');
    updateQuickCapture();
    quickInput.focus();
    quickInput.select(); // unfinished text from last time is still there; typing replaces it
    refreshClickThroughSoon();
  }

  /** Hides the box and hands the keyboard back to the app the user was in. */
  function closeQuickCapture() {
    if (quickCapture.classList.contains('hidden')) return;
    quickCapture.classList.add('hidden');
    quickInput.blur();
    refreshClickThroughSoon();
    if (isElectron) window.electronAPI.finishCapture();
  }

  function saveQuickCapture() {
    const text = quickInput.value.replace(/\r\n?/g, '\n').trim();
    if (!text) {
      closeQuickCapture();
      return;
    }
    const found = findQuickReminder();
    // The full text is always kept, so a misread time never loses any words
    const fields = { title: titleFrom((found && found.text) || text), content: text };
    if (found) Object.assign(fields, reminderFields(found.time, found.repeat, found.repeatDay));
    const note = createNewNote(fields);
    quickInput.value = '';
    ignoreQuickReminder = false;
    closeQuickCapture();
    playFluentSound('save');
    showUndoToast(found ? `Saved · ⏰ ${formatReminder(found.time)}` : 'Saved to your notes', () => deleteNoteById(note.id));
  }

  quickInput.addEventListener('input', updateQuickCapture);
  quickInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    saveQuickCapture();
  });
  document.getElementById('btn-quick-save').addEventListener('click', saveQuickCapture);
  document.getElementById('btn-quick-no-reminder').addEventListener('click', () => {
    ignoreQuickReminder = true;
    updateQuickCapture();
    quickInput.focus();
  });

  /** Turns text copied in another app into a note, without taking the keyboard away from that app. */
  function saveClip(clip) {
    const text = String(clip || '').replace(/\r\n?/g, '\n').trim();
    if (!text) {
      showUndoToast('Copy some text first, then press Ctrl+Alt+K');
      return;
    }
    if (lastClip && lastClip.text === text && notes.some(n => n.id === lastClip.id)) {
      showUndoToast('That text is already saved');
      return;
    }
    const note = createNewNote({ title: titleFrom(text), content: text });
    lastClip = { text, id: note.id };
    playFluentSound('save');
    showUndoToast('Copied text saved as a note', () => deleteNoteById(note.id));
  }

  // --- Settings & Recently Deleted Panels ---
  const settingsPanel = document.getElementById('settings-panel');
  const trashPanel = document.getElementById('trash-panel');
  const trashList = document.getElementById('trash-list');
  const btnEmptyTrash = document.getElementById('btn-empty-trash');
  const settingTheme = document.getElementById('setting-theme');
  const settingSide = document.getElementById('setting-side');
  const settingDisplay = document.getElementById('setting-display');
  const settingSound = document.getElementById('setting-sound');
  const settingOnTop = document.getElementById('setting-ontop');
  const settingAutoStart = document.getElementById('setting-autostart');

  function closePanels() {
    settingsPanel.classList.add('hidden');
    trashPanel.classList.add('hidden');
    refreshClickThroughSoon();
  }

  async function openSettings() {
    closePanels();
    hidePeekCard();
    settingTheme.value = appState.theme;
    settingSide.value = currentDockSide;
    settingSound.checked = isSoundEnabled;
    settingOnTop.checked = appState.isAlwaysOnTop;
    settingsPanel.classList.remove('hidden');
    settingsPanel.querySelectorAll('.desktop-only').forEach(row => row.classList.toggle('hidden', !isElectron));
    refreshClickThroughSoon();
    if (!isElectron) return;

    const info = await window.electronAPI.getSystemInfo();
    settingAutoStart.checked = info.autoStart;
    settingDisplay.innerHTML = info.displays.map(d =>
      `<option value="${d.id}"${d.current ? ' selected' : ''}>${Fmt.escapeHtml(d.label)}</option>`).join('');
    document.getElementById('setting-display-row').classList.toggle('hidden', info.displays.length < 2);
    const warning = document.getElementById('hotkey-warning');
    warning.classList.toggle('hidden', !info.unavailableHotkeys.length);
    warning.textContent = `Another app is already using ${info.unavailableHotkeys.join(', ')}.`;
  }

  function renderTrash() {
    trashList.innerHTML = trash.map(item => {
      const days = Math.max(1, Math.ceil(TRASH_DAYS - (Date.now() - item.deletedAt) / 86400000));
      return `
        <div class="trash-item theme-note-${Fmt.escapeHtml(item.note.color)}" data-id="${Fmt.escapeHtml(item.note.id)}">
          <div class="trash-text"><strong>${Fmt.escapeHtml(item.note.title)}</strong><span>${days} day${days === 1 ? '' : 's'} left</span></div>
          <button class="panel-btn">Restore</button>
        </div>`;
    }).join('') || '<p class="panel-empty">Nothing here. Deleted notes stay for 30 days.</p>';
    btnEmptyTrash.classList.toggle('hidden', !trash.length);
    btnEmptyTrash.textContent = 'Empty';
    delete btnEmptyTrash.dataset.confirm;
  }

  document.getElementById('btn-dock-settings').addEventListener('click', () => {
    if (settingsPanel.classList.contains('hidden')) openSettings();
    else closePanels();
  });
  document.querySelectorAll('.panel-close').forEach(btn => btn.addEventListener('click', closePanels));
  document.getElementById('btn-open-trash').addEventListener('click', () => {
    closePanels();
    renderTrash();
    trashPanel.classList.remove('hidden');
  });
  document.getElementById('btn-open-folder').addEventListener('click', () => window.electronAPI.openDataFolder());

  trashList.addEventListener('click', (e) => {
    if (!e.target.closest('button')) return;
    restoreFromTrash(e.target.closest('.trash-item').dataset.id);
    renderTrash();
  });
  btnEmptyTrash.addEventListener('click', () => {
    if (!btnEmptyTrash.dataset.confirm) {
      btnEmptyTrash.dataset.confirm = 'yes';
      btnEmptyTrash.textContent = 'Click again to delete forever';
      return;
    }
    trash = [];
    saveTrash();
    renderTrash();
    playFluentSound('delete');
  });

  settingTheme.addEventListener('change', () => setTheme(settingTheme.value));
  settingSide.addEventListener('change', () => setDockSide(settingSide.value));
  settingSound.addEventListener('change', () => {
    toggleSound(settingSound.checked);
    saveAppState();
  });
  settingOnTop.addEventListener('change', () => setAlwaysOnTop(settingOnTop.checked));
  settingDisplay.addEventListener('change', () => {
    appState.displayId = Number(settingDisplay.value);
    saveAppState();
    window.electronAPI.setDisplay(appState.displayId);
  });
  settingAutoStart.addEventListener('change', async () => {
    const result = await window.electronAPI.setAutoStart(settingAutoStart.checked);
    settingAutoStart.checked = result.autoStart;
  });

  /** Keeps everything reachable after a screen or resolution change. */
  window.addEventListener('resize', () => {
    if (typeof appState.dockTop === 'number') positionDock(appState.dockTop);
    if (editorWindow.classList.contains('is-positioned')) {
      const rect = editorWindow.getBoundingClientRect();
      editorWindow.style.left = `${Math.max(10, Math.min(rect.left, window.innerWidth - rect.width - 10))}px`;
      editorWindow.style.top = `${Math.max(10, Math.min(rect.top, window.innerHeight - 80))}px`;
    }
    renderPinnedNotes();
  });

  // --- Initialization ---
  setupNativeWidgetMode();
  loadNotes();
  applyDockSide(currentDockSide);
  renderDockTabs();
  updateSoundUI();
  updateClock();
  setInterval(updateClock, 1000);
  setInterval(checkReminders, 5000);

})();
