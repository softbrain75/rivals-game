export class LPCSpriteManager {
    constructor() {
        this.sprites = new Map();
        this.animations = new Map();
        this.loadedImages = new Map();
    }

    async loadCharacterSprites(characterName, parts) {
        const character = {
            name: characterName,
            parts: {},
            animations: {}
        };

        // 각 파트별로 스프라이트 로드
        for (const [partType, fileName] of Object.entries(parts)) {
            try {
                const walkImage = await this.loadImage(`/assets/sprites/lpc/walkcycle/${fileName}`);
                
                // 슬래시 애니메이션용 파일명 변환 (BODY_male.png -> BODY_human.png)
                const slashFileName = fileName === 'BODY_male.png' ? 'BODY_human.png' : fileName;
                const slashImage = await this.loadImage(`/assets/sprites/lpc/slash/${slashFileName}`);
                
                character.parts[partType] = {
                    walk: walkImage,
                    slash: slashImage
                };
            } catch (error) {
                console.warn(`Failed to load ${partType} for ${characterName}:`, error);
            }
        }

        // 애니메이션 정보 설정
        character.animations = {
            walk: {
                frameWidth: 64,
                frameHeight: 64,
                frames: 8,
                directions: {
                    up: 0,
                    left: 1,
                    down: 2,
                    right: 3
                }
            },
            slash: {
                frameWidth: 64,
                frameHeight: 64,
                frames: 6,
                directions: {
                    up: 0,
                    left: 1,
                    down: 2,
                    right: 3
                }
            }
        };

        this.sprites.set(characterName, character);
        return character;
    }

    async loadImage(src) {
        if (this.loadedImages.has(src)) {
            return this.loadedImages.get(src);
        }

        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.loadedImages.set(src, img);
                resolve(img);
            };
            img.onerror = reject;
            img.src = src;
        });
    }

    drawCharacter(ctx, characterName, animation, direction, frame, x, y, scale = 1) {
        const character = this.sprites.get(characterName);
        if (!character) {
            console.warn(`Character ${characterName} not loaded`);
            return;
        }

        const animData = character.animations[animation];
        if (!animData) {
            console.warn(`Animation ${animation} not found for ${characterName}`);
            return;
        }

        const directionRow = animData.directions[direction] || 0;
        const frameX = (frame % animData.frames) * animData.frameWidth;
        const frameY = directionRow * animData.frameHeight;

        // 각 파트를 올바른 순서대로 그리기 (레이어링)
        // LPC 스프라이트는 특정 순서로 그려야 함: 몸 → 다리 → 발 → 몸통 → 머리
        const properLayerOrder = ['body', 'legs', 'feet', 'torso', 'head'];
        
        for (const partType of properLayerOrder) {
            if (character.parts[partType]) {
                const images = character.parts[partType];
                if (images && images[animation]) {
                    ctx.drawImage(
                        images[animation],
                        frameX, frameY, animData.frameWidth, animData.frameHeight,
                        x, y, animData.frameWidth * scale, animData.frameHeight * scale
                    );
                }
            }
        }
    }

    getCharacter(name) {
        return this.sprites.get(name);
    }

    isLoaded(name) {
        return this.sprites.has(name);
    }
}
