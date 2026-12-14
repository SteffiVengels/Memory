import type { GameSettings, Player } from './interfaces/game-settings.interface';

const themePreviews = import.meta.glob<string>('./assets/img/themes/*/*_theme_visual.png', {
    eager: true,
    import: 'default',
});

const settingsForm = document.getElementById('settings-form') as HTMLFormElement;
const themePreview = document.getElementById('theme-preview') as HTMLImageElement;
const summaryTheme = document.getElementById('summary-theme') as HTMLElement;
const summaryPlayer = document.getElementById('summary-player') as HTMLElement;
const summarySize = document.getElementById('summary-size') as HTMLElement;
const startButton = document.getElementById('start-button') as HTMLButtonElement;

/**
 * Returns the checked radio button of a group, or null if none is checked.
 */
function getCheckedInput(name: string): HTMLInputElement | null {
    return settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Returns the value of the checked radio button, or an empty string.
 */
function getCheckedValue(name: string): string {
    const input = getCheckedInput(name);
    if (input === null) {
        return '';
    }
    return input.value;
}

/**
 * Returns the visible label text of the checked radio button, or an empty string.
 */
function getCheckedLabel(name: string): string {
    const input = getCheckedInput(name);
    if (input === null) {
        return '';
    }
    const labelText = input.nextElementSibling as HTMLElement;
    return labelText.textContent ?? '';
}

/**
 * Shows the preview image of a given theme.
 */
function showThemePreview(theme: string): void {
    const path = `./assets/img/themes/${theme}/${theme}_theme_visual.png`;
    themePreview.src = themePreviews[path];
}

/**
 * Shows the preview image of the selected theme.
 */
function updateThemePreview(): void {
    const theme = getCheckedValue('theme');
    if (theme !== '') {
        showThemePreview(theme);
    }
}

/**
 * Shows a theme's preview on hover and restores the selected theme's preview afterwards.
 */
function addThemeHoverPreview(): void {
    const themeInputs = settingsForm.querySelectorAll<HTMLInputElement>('input[name="theme"]');
    themeInputs.forEach((input) => {
        const label = input.parentElement as HTMLElement;
        label.addEventListener('mouseenter', () => showThemePreview(input.value));
        label.addEventListener('mouseleave', updateThemePreview);
    });
}

/**
 * Updates the summary bar and enables the start button when everything is chosen.
 */
function updateSummary(): void {
    const theme = getCheckedLabel('theme');
    const player = getCheckedLabel('player');
    const size = getCheckedValue('size');

    summaryTheme.textContent = theme !== '' ? theme : 'Game theme';
    summaryPlayer.textContent = player !== '' ? `${player} Player` : 'Player';
    summarySize.textContent = size !== '' ? `Board-${size} Cards` : 'Board size';

    startButton.disabled = theme === '' || player === '' || size === '';
}

/**
 * Syncs preview and summary with the current form state.
 */
function updateSettings(): void {
    updateThemePreview();
    updateSummary();
}

/**
 * Returns the settings the user has chosen in the form.
 */
export function readSettings(): GameSettings {
    return {
        theme: getCheckedValue('theme'),
        player: getCheckedValue('player') as Player,
        size: Number(getCheckedValue('size')),
    };
}

/**
 * Connects the settings form to the preview and summary and shows the start state.
 */
export function initSettings(): void {
    settingsForm.addEventListener('change', updateSettings);
    addThemeHoverPreview();
    updateSettings();
}
