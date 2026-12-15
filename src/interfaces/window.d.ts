/**
 * Init functions that the HTML files call with onload on the body.
 * Each page script puts its init function on window, because module functions are not global.
 */
interface Window {
    initSettings: () => void;
    initGame: () => void;
}
