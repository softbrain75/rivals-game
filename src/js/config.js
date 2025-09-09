// 게임 설정
export const GameConfig = {
    player: {
        maxHealth: 150,
        moveSpeed: 5,
        slideSpeed: 12
    },
    
    weapons: {
        dagger: {
            damage: 30,
            backstabDamage: 150,
            range: 50
        },
        rifle: {
            damage: 15,
            fireRate: 10,
            magazineSize: 30
        }
    },
    
    controls: {
        player1: {
            up: 'KeyW',
            down: 'KeyS',
            left: 'KeyA',
            right: 'KeyD',
            attack: 'Space',
            slide: 'ShiftLeft'
        },
        player2: {
            up: 'ArrowUp',
            down: 'ArrowDown',
            left: 'ArrowLeft',
            right: 'ArrowRight',
            attack: 'Enter',
            slide: 'ShiftRight'
        }
    }
};