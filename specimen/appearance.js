// SPDX-License-Identifier: AGPL-3.0-or-later
// Specimen-only appearance toggle: system -> dark -> light. "system" removes
// data-appearance so the prefers-color-scheme media query decides. A URL hash
// such as #appearance=dark picks the starting state (used for screenshots).
(function () {
  'use strict';
  var STATES = ['system', 'dark', 'light'];
  var KEY = 'reef-specimen-appearance';
  var root = document.documentElement;

  function readStored() {
    try {
      return window.localStorage.getItem(KEY);
    } catch (error) {
      return null;
    }
  }

  function store(state) {
    try {
      window.localStorage.setItem(KEY, state);
    } catch (error) {
      // Storage unavailable (private mode, file://): the toggle still works for this page.
    }
  }

  function initial() {
    var match = /(?:^#|&)appearance=(system|dark|light)\b/.exec(window.location.hash);
    if (match) return match[1];
    var stored = readStored();
    return STATES.indexOf(stored) >= 0 ? stored : 'system';
  }

  function apply(state, button) {
    if (state === 'system') {
      delete root.dataset.appearance;
    } else {
      root.dataset.appearance = state;
    }
    if (button) button.textContent = 'Appearance: ' + state;
  }

  var current = initial();
  apply(current, null);

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('appearance-toggle');
    if (!button) return;
    apply(current, button);
    button.addEventListener('click', function () {
      current = STATES[(STATES.indexOf(current) + 1) % STATES.length];
      apply(current, button);
      store(current);
    });
  });
})();
