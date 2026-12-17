import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./constants.js";
import { RenderSystem } from "../systems/render.js";
import { Editor } from "../systems/editor.js";

export class Engine {

    constructor() {
        // VIEWPORT & CANVAS
        this.viewport = document.getElementById("app-canvas");
        this.canvas = document.createElement("canvas");

        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        // RENDER
        this.editorSystem = new Editor(this.viewport);
        this.renderSystem = new RenderSystem(this.viewport, this.canvas, this.editorSystem);
        // INIT 
        this.Init();
    }

    Init() {
        // RESIZE VIEWPORT AND CANVAS
        window.addEventListener("resize", () => this.resizeCanvas());
        this.resizeCanvas();

        // INIT LOOP
        this.editorSystem.Init();
        requestAnimationFrame((t) => this.Process(t));
    }

    Process(timestamp) {
        this.renderSystem.Render();
        requestAnimationFrame((t) => this.Process(t));
    }

    resizeCanvas() {
        this.viewport.style.left = "0px";
        this.viewport.style.top = "0px";
        this.viewport.width = window.innerWidth;
        this.viewport.height = window.innerHeight;
    }
}
