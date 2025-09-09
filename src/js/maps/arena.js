export class Arena {
    constructor(tilesetManager = null) {
        this.tilesetManager = tilesetManager;
        this.width = 900;  // 원본 캔버스 크기로 변경
        this.height = 600;
        this.tiles = [];
        this.tileSize = 30;
        this.createArena();
    }
    
    createArena() {
        // 격자 바닥 생성
        for (let x = 0; x < this.width; x += this.tileSize) {
            for (let y = 0; y < this.height; y += this.tileSize) {
                this.tiles.push({x, y});
            }
        }
    }
    
    update() {
        // 맵 업데이트 로직 (필요시 추가)
    }
    
    render(ctx) {
        // 배경색
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, this.width, this.height);
        
        // 격자 바닥 그리기
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        for (let tile of this.tiles) {
            ctx.strokeRect(tile.x, tile.y, this.tileSize, this.tileSize);
            
            // 체크 패턴
            if ((tile.x / this.tileSize + tile.y / this.tileSize) % 2 === 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                ctx.fillRect(tile.x, tile.y, this.tileSize, this.tileSize);
            }
        }
        
        // 아레나 벽
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 3;
        ctx.strokeRect(10, 10, this.width - 20, this.height - 20);
    }
    
    getTileAt(x, y) {
        const tileX = Math.floor(x / this.tileSize);
        const tileY = Math.floor(y / this.tileSize);
        
        if (tileX >= 0 && tileX < this.width/this.tileSize && 
            tileY >= 0 && tileY < this.height/this.tileSize) {
            return { x: tileX * this.tileSize, y: tileY * this.tileSize };
        }
        return null;
    }
    
    isWalkable(x, y) {
        // 벽 경계 체크
        return x >= 15 && x <= this.width - 15 && 
               y >= 15 && y <= this.height - 15;
    }
}