import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, GRID_LINE_SIZE, GRID_COLOR, CANVAS_COLOR } from "../core/constants.js";
import { clamp } from "../core/utilities.js";


export class RenderSystem {
    cameraZoom = 1.0;
    cameraX = 0;
    cameraY = 0;

    startDrawX = 0;
    startDrawY = 0;
    mouseX = 0;
    mouseY = 0;
    moveSpeed = 0.5;
    zoomSpeed = 1.1;
    isDrawing = false;

    smoothX = 0;
    smoothY = 0;

    minZoom = 0.1;
    maxZoom = 10;

    isMoving = false;
    wasOutside = false;
    stampCanvas = null;
    stampKey = "";

    constructor(viewport, canvas, editorSystem) {
        this.canvas = canvas;
        this.viewport = viewport;
        this.ctx = canvas.getContext("2d");
        this.viewCtx = viewport.getContext("2d");
        this.editor = editorSystem;

        this.DrawCanvas();
        // this.DrawGrid();

        addEventListener("mousedown", (event) => {
            if (event.button === 1) this.isMoving = true;
            if (event.button === 0 && this.editor.currentTool === "move") this.isMoving = true;

            if (event.button === 0){
                if (this.editor.currentTool !== "eraser" && this.editor.currentTool !== "draw") return;
                const pos = this.screenToCanvas(event.clientX, event.clientY);
                this.mouseX = pos.x;
                this.mouseY = pos.y;
                this.startDrawX = pos.x;
                this.startDrawY = pos.y;
                this.smoothX = pos.x;
                this.smoothY = pos.y;
                this.isDrawing = true;

                this.wasOutside = !this.isInsideCanvas(pos.x, pos.y);
                if (!this.wasOutside) {
                    this.drawBrushDot(pos.x, pos.y);
                }
            }
            
        });

        addEventListener("mousemove", (event) => {
            const pos = this.screenToCanvas(event.clientX, event.clientY);

            

            if(this.isMoving){
                this.cameraX += event.movementX * this.moveSpeed;
                this.cameraY += event.movementY * this.moveSpeed;

            }

            if(pos.x < 0 || pos.y < 0 || pos.x >= this.canvas.width || pos.y >= this.canvas.height){
                return;
            } 
            if (this.isDrawing === true){
                
                this.mouseX = pos.x;
                this.mouseY = pos.y;
            }
           
        });
        addEventListener("mouseup", (event) =>{
            if (this.isMoving){
                this.isMoving = false;
            }

            this.isDrawing = false;
            this.startedDrawing = false
            

        });

        addEventListener("wheel", (event) => {
            
            const newZoom = event.deltaY < 0 ? this.cameraZoom * this.zoomSpeed : this.cameraZoom / this.zoomSpeed;
            
            this.cameraZoom = clamp(newZoom, this.minZoom, this.maxZoom);
        
        });

        addEventListener("mouseleave", (event) =>{
            this.isDrawing = false;
            this.isMoving = false;
            this.wasOutside = true;
            
        });

        addEventListener("keypress", (event) =>{
            if (event.key === "e"){
                if (this.currentTool === "draw"){
                    this.currentTool = "eraser";
                } else{
                    this.currentTool = "draw";
                }
                console.log(this.currentTool);
            }
            
        });
    }

    Render(){
        
        this.viewCtx.clearRect(0, 0, this.viewport.width, this.viewport.height);
        
        this.drawLine();
        this.drawImage();
   
    }


    DrawCanvas(){
        this.ctx.fillStyle = CANVAS_COLOR;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    DrawGrid(x, y, width, height) {
        const step = GRID_SIZE * this.cameraZoom;
        if (step < 4) return; 

        this.viewCtx.beginPath();
        this.viewCtx.strokeStyle = "rgba(0, 0, 0, 0.2)";
        this.viewCtx.lineWidth = GRID_LINE_SIZE * this.cameraZoom;

        for (let i = 0; i <= width; i += step) {
            this.viewCtx.moveTo(x + i, y);
            this.viewCtx.lineTo(x + i, y + height);
        }

        for (let i = 0; i <= height; i += step) {
            this.viewCtx.moveTo(x, y + i);
            this.viewCtx.lineTo(x + width, y + i);
        }

        this.viewCtx.stroke();
    }

    drawImage(){
        
        const width = this.canvas.width * this.cameraZoom;
        const height = this.canvas.height * this.cameraZoom;

        const x = this.cameraX - (width / 2) + (this.viewport.width / 2);
        const y = this.cameraY - (height / 2) + (this.viewport.height / 2);

        const halfW = this.viewport.width / 2 ;
        const halfH = this.viewport.height /2;


        const newX = clamp(x, halfW - width, halfW);
        const newY = clamp(y, halfH - height, halfH);

        this.drawX = newX;
        this.drawY = newY;

        this.viewCtx.fillStyle = "white";
        this.viewCtx.fillRect(newX, newY, width, height);
        
        this.viewCtx.drawImage(this.canvas, newX, newY, width, height);
        this.DrawGrid(newX, newY, width, height);
    }
    
    drawLine(){
        if(!this.isDrawing) return;

        const stab = clamp(this.editor.brushStabilization, 0, 1);
        const follow = 1 - stab * 0.95;

        this.smoothX += (this.mouseX - this.smoothX) * follow;
        this.smoothY += (this.mouseY - this.smoothY) * follow;

        const dx = this.smoothX - this.startDrawX;
        const dy = this.smoothY - this.startDrawY;

        const dist = Math.hypot(dx, dy);
        const step = Math.max(1, this.editor.brushSize * 0.15);

        if (dist < step) return;

        let lastX = this.startDrawX;
        let lastY = this.startDrawY;

        for (let d = step; d <= dist; d+= step){
            const progress = d / dist;
            lastX = this.startDrawX + dx * progress;
            lastY = this.startDrawY + dy * progress;
            this.drawBrushDot(lastX, lastY);
        }

        this.startDrawX = lastX;
        this.startDrawY = lastY;
    }

    drawPoint(x, y){
        this.viewCtx.beginPath();
        this.viewCtx.fillStyle = "rgba(0, 0, 0, 0.5)";
        this.viewCtx.strokeStyle = "rgba(0, 0, 0, 0.67)";
        this.viewCtx.lineWidth = 2;
        this.viewCtx.arc(x, y, 5, Math.PI * 2, 0);
        this.viewCtx.stroke();
        this.viewCtx.fill();
    }

    screenToCanvas(mouseX, mouseY){
        return {
            x: ((mouseX - this.drawX) / this.cameraZoom),
            y: ((mouseY - this.drawY) / this.cameraZoom)
        }
    }

    getCanvasPos(event) {
        const rect = this.viewport.getBoundingClientRect();
        return this.screenToCanvas(event.clientX - rect.left, event.clientY - rect.top);
    }


    drawBrushDot(x, y) {

        
        const radius = Math.max(0.5, this.editor.brushSize / 2);
        const hardness = clamp(this.editor.brushHardness, 0, 1);
        const flow = clamp(this.editor.brushFlow, 0.01, 1);

        const color = this.editor.currentTool === "eraser" ? "rgb(0,0,0)" : this.editor.brushColor;

        this.ctx.globalCompositeOperation =
            this.editor.currentTool === "eraser" ? "destination-out" : "source-over";

        this.ctx.globalAlpha = flow;

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);

        if (hardness >= 1) {
            this.ctx.fillStyle = color;
        } else {
            const grad = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
            grad.addColorStop(0, color);

            if (hardness > 0) {
                grad.addColorStop(hardness, color);
            }

            // Divide a descida em 6 pedaços suaves (elimina o efeito de "anel")
            const steps = 6;
            for (let i = 1; i <= steps; i++) {
                const t = i / steps;                      // vai de 0 (início da borda) até 1 (ponta)
                const pos = hardness + (1 - hardness) * t;
                const alpha = (1 - t) * (1 - t);          // curva suave, sem dobra
                const rgba = color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
                grad.addColorStop(pos, rgba);
            }

            this.ctx.fillStyle = grad;
        }
        this.ctx.globalAlpha = flow * this.editor.brushOpacity;
        this.ctx.fill();
        
        this.ctx.globalCompositeOperation = "source-over";
    }

    isInsideCanvas(x, y) {
        return x >= 0 && x <= this.canvas.width && y >= 0 && y <= this.canvas.height;
    }
}
