export class HUD {
    constructor() {
        this.killFeedMessages = [];
    }
    
    addKillMessage(message) {
        const feed = document.getElementById('killFeed');
        if (!feed) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'killMessage';
        messageDiv.innerHTML = message;
        feed.insertBefore(messageDiv, feed.firstChild);
        
        // 5초 후 제거
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            setTimeout(() => messageDiv.remove(), 300);
        }, 5000);
        
        // 최대 5개 메시지만 유지
        while (feed.children.length > 5) {
            feed.removeChild(feed.lastChild);
        }
    }
    
    updatePlayerHp(playerId, hp, maxHp) {
        const hpBar = document.getElementById(`p${playerId}HpBar`);
        const hpText = document.getElementById(`p${playerId}HpText`);
        
        if (hpBar && hpText) {
            const hpPercent = (hp / maxHp) * 100;
            hpBar.style.width = `${hpPercent}%`;
            hpText.textContent = `${hp} / ${maxHp}`;
        }
    }
    
    updatePlayerKills(playerId, kills) {
        const killsElement = document.getElementById(`p${playerId}Kills`);
        if (killsElement) {
            killsElement.textContent = kills;
        }
    }
}
