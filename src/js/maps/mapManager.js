import { Arena } from './arena.js';
import { TilesetManager } from '../utils/tilesetManager.js';

export class MapManager {
    constructor() {
        this.tilesetManager = new TilesetManager();
        this.currentMap = null;
        this.isLoaded = false;
    }
    
    async initialize() {
        try {
            // 던전 타일셋 로드
            await this.tilesetManager.loadTileset('dungeon');
            
            // 아레나 맵 생성
            this.currentMap = new Arena(this.tilesetManager);
            this.isLoaded = true;
            
            console.log('MapManager initialized successfully');
        } catch (error) {
            console.error('Failed to initialize MapManager:', error);
        }
    }
    
    update() {
        if (this.currentMap) {
            this.currentMap.update();
        }
    }
    
    render(ctx) {
        if (this.currentMap && this.isLoaded) {
            this.currentMap.render(ctx);
        }
    }
    
    getTilesetManager() {
        return this.tilesetManager;
    }
}