// Lives as long as the tab: only a load that starts on Home plays the intro. Set by the shell or the 404 on other pages, and by Home once it has shown.
let played = false
export const introPlayed = () => played
export const skipIntro = () => { played = true }
