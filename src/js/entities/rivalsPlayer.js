import { GameConfig } from '../config.js';

export class RivalsPlayer {
    constructor(x, y, color, controls, name, id, lpcSpriteManager = null, characterName = 'knight') {
        this.x = x;
        this.y = y;
        this.width = 64;  // LPC 스프라이트 크기에 맞게 조정
        this.height = 64;
        this.color = color;
        this.controls = controls;
        this.name = name;
        this.id = id;
        this.lpcSpriteManager = lpcSpriteManager;
        this.characterName = characterName;
        
        // 스탯
        this.maxHp = 150;
        this.hp = this.maxHp;
        this.speed = 5;
        this.slideSpeed = 12;
        this.attackDamage = 30;
        this.backstabDamage = 150; // 즉사
        
        // 상태
        this.vx = 0;
        this.vy = 0;
        this.facing = 'right';
        this.isSliding = false;
        this.slideTimer = 0;
        this.isAttacking = false;
        this.attackTimer = 0;
        this.attackCooldown = 0;
        
        // 통계
        this.kills = 0;
        this.deaths = 0;
        
        // 애니메이션
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.currentAnimation = 'walk';
        this.direction = 'down';
    }
    
    update() {
        // 슬라이딩
        if (this.isSliding) {
            this.slideTimer--;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
            }
        }
        
        // 공격
        if (this.isAttacking) {
            this.attackTimer--;
            if (this.attackTimer <= 0) {
                this.isAttacking = false;
            }
        }
        
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
        
        // 이동
        if (!this.isSliding) {
            this.x += this.vx;
            this.y += this.vy;
        } else {
            // 슬라이딩 중에는 마지막 방향으로 계속 이동
            const slideVx = this.facing === 'right' ? this.slideSpeed : -this.slideSpeed;
            this.x += slideVx;
        }
        
        // 벽 충돌 (캔버스 크기 900x600 기준, LPC 스프라이트 크기 고려)
        this.x = Math.max(15, Math.min(900 - this.width - 15, this.x));
        this.y = Math.max(15, Math.min(600 - this.height - 15, this.y));
        
        // 방향 설정 (LPC 스프라이트용)
        if (this.vx > 0.1) {
            this.direction = 'right';
            this.facing = 'right';
        } else if (this.vx < -0.1) {
            this.direction = 'left';
            this.facing = 'left';
        } else if (this.vy > 0.1) {
            this.direction = 'down';
        } else if (this.vy < -0.1) {
            this.direction = 'up';
        }
        
        // 애니메이션
        this.animationTimer++;
        if (this.animationTimer > 10) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        // 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x + this.width/2, this.y + this.height, 
                   this.width/2, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 슬라이딩 효과
        if (this.isSliding) {
            ctx.globalAlpha = 0.7;
            // 잔상 효과
            for (let i = 1; i <= 3; i++) {
                ctx.globalAlpha = 0.3 - i * 0.1;
                const offsetX = this.facing === 'right' ? -i * 10 : i * 10;
                this.drawCharacter(ctx, this.x + offsetX, this.y);
            }
            ctx.globalAlpha = 1;
        }
        
        // 캐릭터 그리기
        this.drawCharacter(ctx, this.x, this.y);
        
        // 공격 이펙트
        if (this.isAttacking) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.7;
            
            const attackX = this.facing === 'right' ? 
                          this.x + this.width : this.x - 20;
            
            // 검 휘두르기 효과
            ctx.beginPath();
            ctx.arc(attackX + 10, this.y + this.height/2, 
                   25, 0, Math.PI * 1.5);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        
        // 방향 표시
        if (this.facing === 'left') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.beginPath();
            ctx.moveTo(this.x - 5, this.y + this.height/2);
            ctx.lineTo(this.x - 15, this.y + this.height/2 - 5);
            ctx.lineTo(this.x - 15, this.y + this.height/2 + 5);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    drawCharacter(ctx, x, y) {
        // LPC 스프라이트 사용
        if (this.lpcSpriteManager && this.lpcSpriteManager.isLoaded(this.characterName)) {
            // 이동 상태에 따라 애니메이션 설정
            const isMoving = Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1;
            this.currentAnimation = this.isAttacking ? 'slash' : 'walk';
            
            // 애니메이션 프레임 계산
            let frame = 0;
            if (isMoving && !this.isAttacking) {
                frame = Math.floor(this.animationFrame / 2) % 8; // 걷기 애니메이션
            } else if (this.isAttacking) {
                frame = Math.floor(this.attackTimer / 2) % 6; // 공격 애니메이션
            }
            
            this.lpcSpriteManager.drawCharacter(
                ctx,
                this.characterName,
                this.currentAnimation,
                this.direction,
                frame,
                x,
                y,
                1 // 스케일
            );
        } else {
            // 백업: 색깔 블록으로 그리기
            ctx.fillStyle = this.color;
            
            // 몸통
            ctx.fillRect(x + 5, y + 15, this.width - 10, this.height - 20);
            
            // 머리
            ctx.beginPath();
            ctx.arc(x + this.width/2, y + 10, 8, 0, Math.PI * 2);
            ctx.fill();
            
            // 팔
            if (this.isAttacking) {
                // 공격 자세
                const armX = this.facing === 'right' ? x + this.width - 5 : x + 5;
                ctx.fillRect(armX, y + 18, 
                           this.facing === 'right' ? 15 : -15, 4);
            } else {
                // 일반 자세
                ctx.fillRect(x + 2, y + 18, 4, 15);
                ctx.fillRect(x + this.width - 6, y + 18, 4, 15);
            }
            
            // 다리 (걷기 애니메이션)
            const legOffset = Math.sin(this.animationFrame) * 3;
            ctx.fillRect(x + 8, y + this.height - 15, 5, 15);
            ctx.fillRect(x + this.width - 13, y + this.height - 15 + legOffset, 5, 15);
            
            // 무기 (단검)
            if (!this.isAttacking) {
                ctx.fillStyle = '#silver';
                const weaponX = this.facing === 'right' ? 
                              x + this.width - 3 : x - 2;
                ctx.fillRect(weaponX, y + 20, 5, 15);
            }
        }
    }
    
    handleInput(keys) {
        this.vx = 0;
        this.vy = 0;
        
        if (!this.isSliding) {
            // 이동
            if (keys[this.controls.left]) {
                this.vx = -this.speed;
                this.facing = 'left';
            }
            if (keys[this.controls.right]) {
                this.vx = this.speed;
                this.facing = 'right';
            }
            if (keys[this.controls.up]) {
                this.vy = -this.speed;
            }
            if (keys[this.controls.down]) {
                this.vy = this.speed;
            }
            
            // 슬라이딩
            if (keys[this.controls.slide] && !this.isSliding) {
                this.isSliding = true;
                this.slideTimer = 15;
                // playSound(200, 0.1, 'sawtooth');
            }
        }
        
        // 공격
        if (keys[this.controls.attack] && this.attackCooldown === 0) {
            this.attack();
        }
    }
    
    attack() {
        this.isAttacking = true;
        this.attackTimer = 10;
        this.attackCooldown = 20;
        // playSound(300, 0.1, 'square');
    }
    
    takeDamage(damage, attacker, isBackstab) {
        this.hp -= damage;
        this.hp = Math.max(0, this.hp);
        
        // 피격 효과음
        // playSound(150, 0.2, 'triangle');
        
        // 사망 처리
        if (this.hp <= 0) {
            this.deaths++;
            attacker.kills++;
            
            // 킬 메시지
            const method = isBackstab ? 
                         '<span class="backstab">백스탭</span>' : '단검';
            window.addKillMessage(`${attacker.name}이(가) ${this.name}을(를) ${method}으로 처치!`);
            
            // 승리 효과음
            // playSound(500, 0.3, 'sine');
            // playSound(700, 0.3, 'sine');
            
            // 리스폰
            setTimeout(() => this.respawn(), 2000);
        }
        
        this.updateHpBar();
    }
    
    respawn() {
        if (!window.gameRunning) return;
        
        this.hp = this.maxHp;
        this.x = this.id === 1 ? 100 : 900 - 130;
        this.y = 600 / 2;
        this.isAttacking = false;
        this.isSliding = false;
        this.updateHpBar();
    }
    
    updateHpBar() {
        const hpBar = document.getElementById(`p${this.id}HpBar`);
        const hpText = document.getElementById(`p${this.id}HpText`);
        const kills = document.getElementById(`p${this.id}Kills`);
        
        if (hpBar && hpText && kills) {
            const hpPercent = (this.hp / this.maxHp) * 100;
            hpBar.style.width = `${hpPercent}%`;
            hpText.textContent = `${this.hp} / ${this.maxHp}`;
            kills.textContent = this.kills;
        }
    }
    
    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
    
    getAttackHitbox() {
        if (!this.isAttacking) return null;
        
        const attackX = this.facing === 'right' ? 
                      this.x + this.width : this.x - 30;
        
        return {
            x: attackX,
            y: this.y,
            width: 30,
            height: this.height
        };
    }
    
    isBackstab(target) {
        // 타겟의 뒤에서 공격했는지 확인
        const attackerCenter = this.x + this.width / 2;
        const targetCenter = target.x + target.width / 2;
        
        if (target.facing === 'right' && attackerCenter < targetCenter) {
            return true;
        }
        if (target.facing === 'left' && attackerCenter > targetCenter) {
            return true;
        }
        return false;
    }
}
