/**
 * Returns the text of the "back to game" button for a theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function getBackText(theme: string): string {
    if (theme === 'gaming' || theme === 'foods') {
        return 'No, back to game';
    }
    return 'Back to game';
}

/**
 * Returns the text of the "quit game" button for a theme.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
function getQuitText(theme: string): string {
    return theme === 'gaming' ? 'Yes, quit game' : 'Exit game';
}

/**
 * Sets the button texts for the theme and opens the exit dialog.
 *
 * @param theme - Folder name of the theme, e.g. "code_vibes".
 */
export function openExitDialog(theme: string): void {
    const exitDialog = document.getElementById('exit-dialog') as HTMLDialogElement;
    const backButton = document.getElementById('back-button') as HTMLButtonElement;
    const quitButton = document.getElementById('quit-button') as HTMLButtonElement;
    backButton.textContent = getBackText(theme);
    quitButton.textContent = getQuitText(theme);
    exitDialog.showModal();
}

/**
 * Closes the exit dialog.
 */
export function closeExitDialog(): void {
    const exitDialog = document.getElementById('exit-dialog') as HTMLDialogElement;
    exitDialog.close();
}

/**
 * Leaves the game and goes back to the settings page.
 */
export function quitGame(): void {
    window.location.href = 'settings.html';
}
