import { RivalsPlayer } from './entities/rivalsPlayer.js';
import { Arena } from './maps/arena.js';
import { SoundManager } from './utils/rivalsSound.js';
import { LPCSpriteManager } from './utils/lpcSpriteManager.js';

export class RivalsGame {
    constructor(canvas) {
        console.log('RivalsGame constructor called');
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = 900;
        this.canvas.height = 600;
        
        this.running = false;
        this.gameTime = 0;
        this.keys = {};
        
        this.soundManager = new SoundManager();
        this.lpcSpriteManager = new LPCSpriteManager();
        this.arena = null;
        this.player1 = null;
        this.player2 = null;
    // this.init(); // 생성자에서 init() 호출 제거
    }
    
    async init() {
        console.log('RivalsGame init started');
        
        try {
            await this.soundManager.initialize();
            console.log('Sound manager initialized');
            
            // LPC 스프라이트 로드
            await this.loadCharacterSprites();
            console.log('Character sprites loaded');
            
            this.arena = new Arena(null); // tilesetManager 없이 Arena 생성
            console.log('Arena created');
            
            this.player1 = new RivalsPlayer(
                100, this.canvas.height / 2,
                '#4a90e2',
                {
                    up: 'KeyW',
                    down: 'KeyS',
                    left: 'KeyA',
                    right: 'KeyD',
                    attack: 'Space',
                    slide: 'ShiftLeft'
                },
                '플레이어 1',
                1,
                this.lpcSpriteManager,
                'knight'
            );
            console.log('Player 1 created');
            
            this.player2 = new RivalsPlayer(
                this.canvas.width - 130, this.canvas.height / 2,
                '#e74c3c',
                {
                    up: 'ArrowUp',
                    down: 'ArrowDown',
                    left: 'ArrowLeft',
                    right: 'ArrowRight',
                    attack: 'Enter',
                    slide: 'ControlRight'
                },
                '플레이어 2',
                2,
                this.lpcSpriteManager,
                'mage'
            );
            console.log('Player 2 created');
            
            this.player1.updateHpBar();
            this.player2.updateHpBar();
            console.log('HP bars updated');
            
            this.setupEventListeners();
            console.log('Event listeners setup complete');
            
        } catch (error) {
            console.error('Error in RivalsGame init:', error);
        }
    }
    
    async loadCharacterSprites() {
        // 나이트 캐릭터 (플레이어 1)
        // walk 폴더에는 BODY_male.png, slash 폴더에는 BODY_human.png 사용
        const knightParts = {
            body: 'BODY_male.png', // walkcycle용, slash에서는 BODY_human.png로 변환됨
            torso: 'TORSO_chain_armor_torso.png',
            legs: 'LEGS_pants_greenish.png',
            feet: 'FEET_plate_armor_shoes.png',
            head: 'HEAD_hair_blonde.png'
        };
        
        // 메이지 캐릭터 (플레이어 2)
        const mageParts = {
            body: 'BODY_male.png', // walkcycle용, slash에서는 BODY_human.png로 변환됨
            torso: 'TORSO_robe_shirt_brown.png',
            legs: 'LEGS_pants_greenish.png',
            feet: 'FEET_shoes_brown.png',
            head: 'HEAD_hair_blonde.png'
        };
        
        await this.lpcSpriteManager.loadCharacterSprites('knight', knightParts);
        await this.lpcSpriteManager.loadCharacterSprites('mage', mageParts);
    }
    
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // 스페이스바 기본 동작 방지
            if (e.code === 'Space') {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    start() {
        console.log('RivalsGame start called');
        this.running = true;
        this.gameTime = 0;
        window.gameRunning = true; // 전역 변수로 설정
        console.log('Starting game loop');
        this.gameLoop();
    }
    
    gameLoop() {
        if (!this.running) return;
        
        this.update();
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        // 입력 처리
        this.player1.handleInput(this.keys);
        this.player2.handleInput(this.keys);
        
        // 플레이어 업데이트
        this.player1.update();
        this.player2.update();
        
        // 공격 충돌 검사
        this.checkCombat();
        
        // 게임 시간
        this.gameTime++;
        
        // 승리 조건 체크 (10킬)
        if (this.player1.kills >= 10 || this.player2.kills >= 10) {
            this.endGame();
        }
    }
    
    checkCombat() {
        const p1Attack = this.player1.getAttackHitbox();
        const p2Attack = this.player2.getAttackHitbox();
        
        if (p1Attack && this.checkCollision(p1Attack, this.player2.getHitbox())) {
            const isBackstab = this.player1.isBackstab(this.player2);
            const damage = isBackstab ? this.player1.backstabDamage : this.player1.attackDamage;
            this.player2.takeDamage(damage, this.player1, isBackstab);
            this.player1.isAttacking = false; // 한 번만 데미지
            
            if (isBackstab) {
                this.soundManager.playKillSound();
            } else {
                this.soundManager.playHitSound();
            }
        }
        
        if (p2Attack && this.checkCollision(p2Attack, this.player1.getHitbox())) {
            const isBackstab = this.player2.isBackstab(this.player1);
            const damage = isBackstab ? this.player2.backstabDamage : this.player2.attackDamage;
            this.player1.takeDamage(damage, this.player2, isBackstab);
            this.player2.isAttacking = false; // 한 번만 데미지
            
            if (isBackstab) {
                this.soundManager.playKillSound();
            } else {
                this.soundManager.playHitSound();
            }
        }
    }
    
    checkCollision(rect1, rect2) {
        if (!rect1 || !rect2) return false;
        
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    render() {
        // 화면 클리어
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 아레나 그리기
        this.arena.render(this.ctx);
        
        // 플레이어 그리기
        this.player1.draw(this.ctx);
        this.player2.draw(this.ctx);
    }
    
    endGame() {
        this.running = false;
        window.gameRunning = false;
        
        const winner = this.player1.kills >= 10 ? this.player1 : this.player2;
        const loser = winner === this.player1 ? this.player2 : this.player1;
        
        document.getElementById('winnerText').textContent = `${winner.name} 승리!`;
        document.getElementById('statsText').innerHTML = `
            ${winner.name}: ${winner.kills}킬 ${winner.deaths}데스<br>
            ${loser.name}: ${loser.kills}킬 ${loser.deaths}데스
        `;
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }
    
    restart() {
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('killFeed').innerHTML = '';
        
        // 플레이어 리셋
        this.player1.hp = this.player1.maxHp;
        this.player1.kills = 0;
        this.player1.deaths = 0;
        this.player1.x = 100;
        this.player1.y = this.canvas.height / 2;
        
        this.player2.hp = this.player2.maxHp;
        this.player2.kills = 0;
        this.player2.deaths = 0;
        this.player2.x = this.canvas.width - 130;
        this.player2.y = this.canvas.height / 2;
        
        this.player1.updateHpBar();
        this.player2.updateHpBar();
        
        this.start();
    }
}
