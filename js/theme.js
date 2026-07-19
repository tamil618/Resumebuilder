// Immediately Invoked Function to prevent FOUC
(function() {
    const themeMode = localStorage.getItem('themeMode') || 'dark';
    const themeColor = localStorage.getItem('themeColor') || '#38bdf8';
    
    document.documentElement.setAttribute('data-theme', themeMode);
    document.documentElement.style.setProperty('--theme-color', themeColor);
})();

window.updateAppTheme = function(mode, color) {
    if(mode) {
        document.documentElement.setAttribute('data-theme', mode);
        localStorage.setItem('themeMode', mode);
    }
    if(color) {
        document.documentElement.style.setProperty('--theme-color', color);
        localStorage.setItem('themeColor', color);
        
        // Backwards compatibility for builder.js
        if(window.changeTheme) {
            window.changeTheme(color);
        }
    }
}
