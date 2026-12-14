// Automatic tests on the phone (.../prova screens opened from links, and timing logs in Documents/*.log).
// Off in release builds: any web page or app can open scuolainglese:// links.
// They are on in development, or in a build made with EXPO_PUBLIC_PROVE=1.

export const PROVE_ATTIVE = __DEV__ || process.env.EXPO_PUBLIC_PROVE === '1';
