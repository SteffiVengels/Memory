const gameView = document.getElementById('game-view') as HTMLElement;
const exitDialog = document.getElementById('exit-dialog') as HTMLDialogElement;
const backButton = document.getElementById('back-button') as HTMLButtonElement;
const quitButton = document.getElementById('quit-button') as HTMLButtonElement;

/**
 * Returns the text of the "back to game" button for a theme.
 */
function getBackText(theme: string): string {
    if (theme === 'gaming' || theme === 'foods') {
        return 'No, back to game';
    }
    return 'Back to game';
}

/**
 * Returns the text of the "quit game" button for a theme.
 */
function getQuitText(theme: string): string {
    if (theme === 'gaming') {
        return 'Yes, quit game';
    }
    return 'Exit game';
}

/**
 * Sets the button texts for the current theme and opens the exit dialog.
 */
export function openExitDialog(): void {
    const theme = gameView.dataset.theme ?? '';
    backButton.textContent = getBackText(theme);
    quitButton.textContent = getQuitText(theme);
    exitDialog.showModal();
}

/**
 * Closes the exit dialog.
 */
export function closeExitDialog(): void {
    exitDialog.close();
}

backButton.addEventListener('click', closeExitDialog);
