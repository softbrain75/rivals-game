// 게임 메인 클래스
import { Player } from './entities/player.js';
import { InputManager } from './systems/input.js';
import { MapManager } from './maps/mapManager.js';
import { LPCSpriteManager } from './utils/lpcSpriteManager.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = 1200;
        this.canvas.height = 800;
        
        this.running = false;
        this.players = [];
        this.isInitialized = false;
        
        this.init();
    }
    
    async init() {
        this.inputManager = new InputManager();
        this.mapManager = new MapManager();
        this.lpcSpriteManager = new LPCSpriteManager();
        
        // 맵 매니저 초기화 (타일셋 로드 포함)
        await this.mapManager.initialize();
        
        // LPC 캐릭터 스프라이트 로드
        await this.loadCharacterSprites();
        
        // 플레이어 생성 (타일셋 매니저와 LPC 스프라이트 매니저 전달)
        const tilesetManager = this.mapManager.getTilesetManager();
        this.players.push(new Player(100, 400, 'player1', tilesetManager, this.lpcSpriteManager));
        this.players.push(new Player(1100, 400, 'player2', tilesetManager, this.lpcSpriteManager));
        
        this.isInitialized = true;
    }
    
    async loadCharacterSprites() {
        try {
            // 기사 캐릭터 로드 (더 많은 파트 추가)
            await this.lpcSpriteManager.loadCharacterSprites('knight', {
                'body': 'BODY_male.png',
                'legs': 'LEGS_plate_armor_pants.png',
                'torso': 'TORSO_plate_armor_torso.png',
                'head': 'HEAD_plate_armor_helmet.png',
                'hands': 'HANDS_plate_armor_gloves.png',
                'feet': 'FEET_shoes_brown.png',
                'weapon': 'WEAPON_shield_cutout_body.png'
            });
            
            // 마법사 캐릭터 로드 (더 많은 파트 추가)
            await this.lpcSpriteManager.loadCharacterSprites('mage', {
                'body': 'BODY_male.png',
                'legs': 'LEGS_robe_skirt.png',
                'torso': 'TORSO_robe_shirt_brown.png',
                'head': 'HEAD_robe_hood.png',
                'hands': 'HANDS_plate_armor_gloves.png',
                'feet': 'FEET_shoes_brown.png',
                'weapon': 'WEAPON_dagger.png'
            });
            
            console.log('LPC character sprites loaded successfully');
        } catch (error) {
            console.error('Failed to load LPC character sprites:', error);
        }
    }
    
    start() {
        this.running = true;
        this.gameLoop();
    }
    
    gameLoop() {
        if (!this.running) return;
        
        this.update();
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        if (!this.isInitialized) return;
        
        this.mapManager.update();
        
        for (const player of this.players) {
            player.update();
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (!this.isInitialized) {
            // 로딩 화면
            this.ctx.fillStyle = '#000000';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '32px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Loading Game...', this.canvas.width / 2, this.canvas.height / 2);
            return;
        }
        
        this.mapManager.render(this.ctx);
        
        for (const player of this.players) {
            player.render(this.ctx);
        }
    }
}