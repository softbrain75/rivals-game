export class SoundManager {
    constructor() {
        this.sounds = {};
    }
    
    loadSound(name, path) {
        this.sounds[name] = new Audio(path);
    }
    
    play(name) {
        if (this.sounds[name]) {
            this.sounds[name].play();
        }
    }
}