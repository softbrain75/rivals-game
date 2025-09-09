// RIVALS 게임 메인 진입점
import { Game } from './game.js';
import { AssetLoader } from './utils/assetLoader.js';
import { RivalsGame } from './rivalsGame.js';
import { HUD } from './ui/rivalsHud.js';

let game = null;

// 전역 변수들
let rivalsGame;
let hud;

window.addEventListener('DOMContentLoaded', async () => {
    console.log('🎮 RIVALS 게임 시작...');

// 킬 메시지 함수를 전역으로 노출
window.addKillMessage = function(message) {
    if (hud) {
        hud.addKillMessage(message);
    }
};

// 게임 시작 함수
window.startGame = async function() {
    console.log('startGame function called');
    try {
        document.getElementById('startScreen').classList.add('hidden');

        const canvas = document.getElementById('gameCanvas');
        console.log('Canvas found:', canvas);

        rivalsGame = new RivalsGame(canvas);
        console.log('RivalsGame created:', rivalsGame);

        hud = new HUD();
        console.log('HUD created:', hud);

        await rivalsGame.init();
        rivalsGame.start();
        console.log('Game started');
    } catch (error) {
        console.error('Error starting game:', error);
    }
};

// 게임 재시작 함수
window.restartGame = function() {
    if (rivalsGame) {
        rivalsGame.restart();
    }
};

// 게임 상태를 전역으로 노출
window.gameRunning = false;

// 페이지 로드 시 초기화
window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    console.log('RIVALS game loaded successfully!');
});
});