import { hexToRGBA } from "../core/utilities.js";

export class Editor{

    constructor(viewport){
        this.viewport = viewport;
        this.currentTool = "move";

        // CAMERA
        this.camSpeed = 1.0;
        this.camZoom = 1.0;

        this.camX = 0;
        this.camY = 0;

        this.startX = 0;
        this.starY = 0;

        this.minZoom = 0.1;
        this.maxZoom = 10;

        this.isMoving = false;
        this.isZooming = false;

        // MOUSE INPUT
        this.mouseX = 0;
        this.mouseY = 0;

        // BRUSH TOOL
        this.brushColor = "rgb(255,255,255)";
        this.brushSize = 5;
        this.brushHardness = 0.5;
        this.brushFlow = 0.3;
        this.brushOpacity = 1;
        this.brushStabilization = 0.7;

    }

    Init(){
        // BRUSH SIZE
        const brushSizeInput = document.getElementById("brush-size");
        this.brushSize = brushSizeInput.valueAsNumber;

        brushSizeInput.addEventListener("input", () =>{
            this.brushSize = brushSizeInput.valueAsNumber;        
        });

        // BRUSH COLOR
        const colorPickerInput = document.getElementById("color-picker");
        this.brushColor = hexToRGBA(colorPickerInput.value);

        colorPickerInput.addEventListener("input", () =>{
            this.brushColor = hexToRGBA(colorPickerInput.value);
        });        

        // BRUSH HARDNESS
        const brushHardnessInput = document.getElementById("brush-hardness");
        this.brushHardness = brushHardnessInput.valueAsNumber;

        brushHardnessInput.addEventListener("input", () =>{
            this.brushHardness = brushHardnessInput.valueAsNumber;
        });

        // BRUSH OPACITY
        const brushOpacityInput = document.getElementById("brush-opacity");
        this.brushOpacity = brushOpacityInput.valueAsNumber;

        brushOpacityInput.addEventListener("input", () =>{
            this.brushOpacity = brushOpacityInput.valueAsNumber;

        });

        // BRUSH STABILIZATION
        const brushStabilizationInput = document.getElementById("brush-stabilization");
        this.brushStabilization = brushStabilizationInput.valueAsNumber;

        brushStabilizationInput.addEventListener("input", () =>{
            this.brushStabilization = brushStabilizationInput.valueAsNumber;
            console.log(this.brushStabilization);
        });

        // RADIO MOVE
        this.currentTool = "move";
        this.changeCursor(this.currentTool);
        const radioMoveInput = document.getElementsByClassName("radio-input");
        for (const radio of radioMoveInput){
            radio.addEventListener("change", () =>{
                if(radio.checked){
                    this.currentTool = radio.value;
                    this.changeCursor(this.currentTool);
                    console.log(this.currentTool);
                }
            });
        }


    }

    Process(){

    }

    changeCursor(tool){
        if (tool === "move"){
            this.viewport.style.cursor = "grab";
        } else {
            this.viewport.style.cursor = "crosshair";

        }
    }
}