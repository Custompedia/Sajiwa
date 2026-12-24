/*
 * What the website's code holds and the dashboard has to know: the videos under public/home/projects. This is the
 * copy the dashboard and its Worker use, because their build only has admin/ and shared/.
 */

/** Projects with a silent video on the website (public/home/projects/<slug>/loop*). */
export const PROJECT_VIDEOS: readonly string[] = ['ap-consultant-office', 'solo-residence', 'the-concierge-bar', 'virgin-bakery']
