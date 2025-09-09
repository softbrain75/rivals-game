export class AssetLoader {
    constructor() {
        this.assets = {};
    }
    
    async loadImage(name, path) {
        const img = new Image();
        img.src = path;
        await img.decode();
        this.assets[name] = img;
        return img;
    }
}