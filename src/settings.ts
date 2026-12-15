/**
 * Returns the URLs of all theme preview images, by file path.
 * Vite replaces import.meta.glob with the image URLs when it builds the page.
 */
function getThemePreviews(): Record<string, string> {
    return import.meta.glob<string>('./assets/img/themes/*/*_theme_visual.png', {
        eager: true,
        import: 'default',
    });
}

/**
 * Returns the checked radio button of a group, or null if none is checked.
 *
 * @param name - Name of the radio group, e.g. "theme".
 */
function getCheckedInput(name: string): HTMLInputElement | null {
    return document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Returns the value of the checked radio button, or an empty string.
 *
 * @param name - Name of the radio group, e.g. "theme".
 */
function getCheckedValue(name: string): string {
    const input = getCheckedInput(name);
    return input ? input.value : '';
}

/**
 * Returns the visible label text of the checked radio button, or an empty string.
 *
 * @param name - Name of the radio group, e.g. "theme".
 */
function getCheckedLabel(name: string): string {
    const input = getCheckedInput(name);
    return input ? (input.nextElementSibling as HTMLElement).innerText : '';
}

/**
 * Shows the preview image of a given theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function showThemePreview(theme: string): void {
    const themePreview = document.getElementById('theme-preview') as HTMLImageElement;
    themePreview.src = getThemePreviews()[`./assets/img/themes/${theme}/${theme}_theme_visual.png`];
}

/**
 * Shows the preview image of the selected theme.
 */
function updateThemePreview(): void {
    showThemePreview(getCheckedValue('theme'));
}

/**
 * Shows the chosen theme, player and board size in the summary bar.
 */
function updateSummary(): void {
    const player = getCheckedLabel('player');
    const size = getCheckedValue('size');

    const summaryTheme = document.getElementById('summary-theme') as HTMLElement;
    const summaryPlayer = document.getElementById('summary-player') as HTMLElement;
    const summarySize = document.getElementById('summary-size') as HTMLElement;

    summaryTheme.textContent = getCheckedLabel('theme');
    summaryPlayer.textContent = player ? `${player} Player` : 'Player';
    summarySize.textContent = size ? `Board-${size} Cards` : 'Board size';
}

/**
 * Enables the start button once a player and a board size are chosen.
 */
function updateStartButton(): void {
    const startButton = document.getElementById('start-button') as HTMLButtonElement;
    startButton.disabled = !getCheckedInput('player') || !getCheckedInput('size');
}

/**
 * Syncs preview, summary and start button with the current form state.
 */
function updateSettings(): void {
    updateThemePreview();
    updateSummary();
    updateStartButton();
}

/**
 * Shows a theme's preview on hover and restores the selected theme's preview afterwards.
 */
function addThemeHoverPreview(): void {
    const themeInputs = document.querySelectorAll<HTMLInputElement>('input[name="theme"]');
    themeInputs.forEach((input) => {
        const label = input.parentElement as HTMLElement;
        label.addEventListener('mouseenter', () => showThemePreview(input.value));
        label.addEventListener('mouseleave', updateThemePreview);
    });
}

/**
 * Connects the form to the preview and summary and shows the start state.
 * Called by onload on the body of settings.html.
 * Submitting the form opens game.html with the choices in the URL,
 * e.g. game.html?theme=gaming&player=blue&size=24.
 */
function initSettings(): void {
    const settingsForm = document.getElementById('settings-form') as HTMLFormElement;
    settingsForm.addEventListener('change', updateSettings);
    addThemeHoverPreview();
    updateSettings();
}

// Module functions are not global, so onload="initSettings()" needs this to find the function.
window.initSettings = initSettings;
