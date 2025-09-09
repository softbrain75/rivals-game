import { GameConfig } from '../config.js';

export class InputManager {
    constructor() {
        this.keys = {};
        this.setupListeners();
    }
    
    setupListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    isKeyPressed(key) {
        return this.keys[key] || false;
    }
}