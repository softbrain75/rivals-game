import { GameConfig } from '../config.js';

export class Player {
    constructor(x, y, id, tilesetManager = null, lpcSpriteManager = null) {
        this.x = x;
        this.y = y;
        this.id = id;
        this.width = 64;  // LPC 스프라이트 크기
        this.height = 64;
        
        this.health = GameConfig.player.maxHealth;
        this.speed = GameConfig.player.moveSpeed;
        
        this.tilesetManager = tilesetManager;
        this.lpcSpriteManager = lpcSpriteManager;
        
        // 캐릭터 타입 설정 (LPC용)
        this.characterName = this.id === 'player1' ? 'knight' : 'mage';
        
        // 애니메이션 상태
        this.currentAnimation = 'walk';
        this.direction = 'down';
        this.frame = 0;
        this.frameTimer = 0;
        this.frameDelay = 100; // 밀리초
        
        // 이동 키 설정
        this.keys = this.id === 'player1' ? 
            { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' } :
            { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
        
        // 속도
        this.vx = 0;
        this.vy = 0;
        this.isMoving = false;
        
        this.lastUpdate = Date.now();
    }
    
    setManagers(tilesetManager, lpcSpriteManager) {
        this.tilesetManager = tilesetManager;
        this.lpcSpriteManager = lpcSpriteManager;
    }
    
    update() {
        const now = Date.now();
        const deltaTime = now - this.lastUpdate;
        this.lastUpdate = now;
        
        // 입력 처리
        this.handleInput();
        
        // 위치 업데이트
        this.x += this.vx;
        this.y += this.vy;
        
        // 화면 경계 체크
        this.x = Math.max(32, Math.min(this.x, 1200 - this.width - 32));
        this.y = Math.max(32, Math.min(this.y, 800 - this.height - 32));
        
        // 이동 상태 체크
        this.isMoving = Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1;
        
        // 방향 설정
        if (Math.abs(this.vx) > Math.abs(this.vy)) {
            this.direction = this.vx > 0 ? 'right' : 'left';
        } else if (Math.abs(this.vy) > 0.1) {
            this.direction = this.vy > 0 ? 'down' : 'up';
        }
        
        // 애니메이션 프레임 업데이트
        this.frameTimer += deltaTime;
        if (this.frameTimer >= this.frameDelay) {
            if (this.isMoving) {
                this.frame = (this.frame + 1) % 8; // 걷기 애니메이션은 8프레임
            } else {
                this.frame = 0; // 정지시 첫 번째 프레임
            }
            this.frameTimer = 0;
        }
        
        // 속도 감소 (마찰)
        this.vx *= 0.8;
        this.vy *= 0.8;
    }
    
    handleInput() {
        // 기본 키보드 입력 (나중에 InputManager와 연동)
        if (this.isKeyPressed(this.keys.up)) this.vy -= this.speed;
        if (this.isKeyPressed(this.keys.down)) this.vy += this.speed;
        if (this.isKeyPressed(this.keys.left)) this.vx -= this.speed;
        if (this.isKeyPressed(this.keys.right)) this.vx += this.speed;
    }
    
    isKeyPressed(keyCode) {
        // 임시 키 입력 체크 (실제로는 InputManager 사용)
        return false; // 일단 비활성화
    }
    
    render(ctx) {
        if (this.lpcSpriteManager && this.lpcSpriteManager.isLoaded(this.characterName)) {
            // LPC 스프라이트 사용
            this.lpcSpriteManager.drawCharacter(
                ctx,
                this.characterName,
                this.currentAnimation,
                this.direction,
                this.frame,
                this.x,
                this.y,
                1 // 스케일
            );
        } else if (this.tilesetManager && this.tilesetManager.isLoaded('dungeon')) {
            // 던전 타일셋의 캐릭터 스프라이트 사용 (백업)
            const characterType = this.id === 'player1' ? 'knight' : 'mage';
            this.tilesetManager.drawTile(
                ctx,
                'dungeon',
                'characters',
                characterType,
                this.x,
                this.y,
                0,
                2 // 2배 확대
            );
        } else {
            // 타일셋이 로드되지 않았을 때 기본 렌더링
            ctx.fillStyle = this.id === 'player1' ? '#4a90e2' : '#e74c3c';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // 플레이어 ID 표시
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.id, this.x + this.width/2, this.y - 5);
        }
        
        // 디버그 정보 (임시)
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px Arial';
        ctx.fillText(`${this.direction} f:${this.frame}`, this.x, this.y - 10);
    }
}