export class TilesetManager {
    constructor() {
        this.tilesets = new Map();
        this.loadedImages = new Map();
    }

    async loadTileset(tilesetName) {
        try {
            // 타일셋 정보 로드
            const response = await fetch('/assets/data/tilesets.json');
            const tilesetData = await response.json();
            
            if (!tilesetData[tilesetName]) {
                throw new Error(`Tileset ${tilesetName} not found`);
            }

            const tileset = tilesetData[tilesetName];
            
            // 이미지 로드
            const image = await this.loadImage(tileset.imagePath);
            this.loadedImages.set(tilesetName, image);
            
            // 타일셋 정보 저장
            this.tilesets.set(tilesetName, tileset);
            
            console.log(`Tileset ${tilesetName} loaded successfully`);
            return tileset;
            
        } catch (error) {
            console.error(`Failed to load tileset ${tilesetName}:`, error);
            throw error;
        }
    }

    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    getTile(tilesetName, category, type, variant = 0) {
        const tileset = this.tilesets.get(tilesetName);
        const image = this.loadedImages.get(tilesetName);
        
        if (!tileset || !image) {
            console.error(`Tileset ${tilesetName} not loaded`);
            return null;
        }

        const tileInfo = tileset.tiles[category]?.[type];
        if (!tileInfo) {
            console.error(`Tile ${category}.${type} not found in tileset ${tilesetName}`);
            return null;
        }

        return {
            image,
            sourceX: tileInfo.x + (variant * tileset.tileSize.width),
            sourceY: tileInfo.y,
            width: tileInfo.width || tileset.tileSize.width,
            height: tileInfo.height || tileset.tileSize.height
        };
    }

    drawTile(ctx, tilesetName, category, type, x, y, variant = 0, scale = 1) {
        const tile = this.getTile(tilesetName, category, type, variant);
        if (!tile) return;

        ctx.drawImage(
            tile.image,
            tile.sourceX, tile.sourceY, tile.width, tile.height,
            x, y, tile.width * scale, tile.height * scale
        );
    }

    getTilesetInfo(tilesetName) {
        return this.tilesets.get(tilesetName);
    }

    isLoaded(tilesetName) {
        return this.tilesets.has(tilesetName) && this.loadedImages.has(tilesetName);
    }
}
