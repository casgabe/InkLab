import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, GRID_LINE_SIZE, GRID_COLOR, CANVAS_COLOR } from "../core/constants.js";

export class RenderSystem {

    currentTool = "draw";
    cameraZoom = 1.0;
    cameraX = 0;
    cameraY = 0;

    drawX = 0;
    drawY = 0;

    startDrawX = 0;
    startDrawY = 0;
    mouseX = 0;
    mouseY = 0;
    moveSpeed = 0.5;
    zoomSpeed = 1.1;
    isDrawing = false;

    minZoom = 0.1;
    maxZoom = 10;

    isMoving = false;

    constructor(viewport, canvas) {
        this.canvas = canvas;
        this.viewport = viewport;
        this.ctx = canvas.getContext("2d");
        this.viewCtx = viewport.getContext("2d");

        this.DrawCanvas();
        // this.DrawGrid();

        addEventListener("mousedown", (event) => {
            if (event.button === 1){
                this.isMoving = true;
            }
            if (event.button === 0){
                this.startedDrawing = true;
                const pos = this.screenToCanvas(event.offsetX, event.offsetY);
                this.mouseX = pos.x;
                this.mouseY = pos.y;
                this.startDrawX = pos.x;
                this.startDrawY = pos.y;
                this.isDrawing = true;
            }
            
        });

        addEventListener("mousemove", (event) => {
            const pos = this.screenToCanvas(event.offsetX, event.offsetY);

            if(pos.x < 0 || pos.y < 0 || pos.x >= this.canvas.width || pos.y >= this.canvas.height) return;

            if(this.isMoving){
                this.cameraX += event.movementX * this.moveSpeed;
                this.cameraY += event.movementY * this.moveSpeed;

            }

            if (this.isDrawing === true){
                
                this.mouseX = pos.x;
                this.mouseY = pos.y;
            }
           
        });
        addEventListener("mouseup", (event) =>{
            if (event.button === 1 && this.isMoving){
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

    DrawGrid(x, y, width, height){
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;

        this.ctx.strokeStyle = GRID_COLOR;
        this.ctx.lineWidth = GRID_LINE_SIZE;

        for(let i = 0; i < canvasWidth; i+= GRID_SIZE){
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }

        for(let i = 0; i < canvasHeight; i+= GRID_SIZE){
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(canvasWidth, i);
            this.ctx.stroke();
        }
        
    }

DrawGrid2(x, y, width, height) {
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
        this.DrawGrid2(newX, newY, width, height);
    }
    
    drawLine(){
        
        if (this.isDrawing){
            this.ctx.beginPath();

            if (this.currentTool === "eraser"){
                this.ctx.globalCompositeOperation = "destination-out";
                this.ctx.strokeStyle = "black";
            } else {
                this.ctx.globalCompositeOperation = "source-over";
                this.ctx.strokeStyle = "black";
            }
               
            this.ctx.lineWidth = 5;
            this.ctx.lineCap = "round";
            this.ctx.lineJoin = "round";
            this.ctx.moveTo(this.startDrawX, this.startDrawY);
            this.ctx.lineTo(this.mouseX, this.mouseY);
            this.ctx.stroke();
            this.ctx.closePath();


            this.ctx.globalCompositeOperation = "source-over";
            this.startDrawX = this.mouseX;
            this.startDrawY = this.mouseY;        
        
        }      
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


}

function clamp(number, min, max){   
    return Math.min(Math.max(number, min), max);
}
