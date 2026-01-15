import * as THREE from "three";
import { Observer } from "./Observer";

function isHTMLElement(
  domElement: HTMLElement | Document
): domElement is HTMLElement {
  return domElement !== document;
}

export class CameraDragControls {
  domElement: HTMLElement | Document;
  observer: Observer;
  enabled: boolean;
  lookSpeed: number;
  lookVertical: boolean;
  offsetX: number;
  offsetY: number;
  lastX: number;
  lastY: number;
  pitch: number;
  yaw: number;
  roll: number;
  viewHalfX: number;
  viewHalfY: number;
  mouseDragOn: boolean;

  constructor(observer: Observer, domElement?: HTMLElement) {
    this.observer = observer;
    const inclineMatrix = new THREE.Matrix4().makeRotationZ(
      this.observer.incline
    );
    this.observer.up.applyMatrix4(inclineMatrix);

    this.domElement = domElement !== undefined ? domElement : document;

    this.enabled = true;
    this.lookSpeed = 0.005;
    this.lookVertical = true;

    this.offsetX = 0;
    this.offsetY = 0;
    this.lastX = 0;
    this.lastY = 0;

    this.pitch = 0;
    this.yaw = 0;
    this.roll = -1;

    this.viewHalfX = 0;
    this.viewHalfY = 0;
    this.mouseDragOn = false;

    if (isHTMLElement(this.domElement)) {
      this.domElement.setAttribute("tabindex", "-1");
    }

    this.addMouseEventHandlers();
    this.handleResize();
  }

  handleResize(): void {
    if (!isHTMLElement(this.domElement)) {
      this.viewHalfX = window.innerWidth / 2;
      this.viewHalfY = window.innerHeight / 2;
    } else {
      this.viewHalfX = this.domElement.offsetWidth / 2;
      this.viewHalfY = this.domElement.offsetHeight / 2;
    }

    this.observer.setDirection(this.pitch, this.yaw);
  }

  update(delta: number): void {
    if (this.enabled === false) return;

    if (this.observer.angularVelocity > 0) {
      this.yaw += this.observer.angularVelocity * delta;
    }

    if (this.mouseDragOn) {
      this.yaw += this.lookSpeed * this.offsetX;

      if (this.lookVertical) {
        this.pitch += this.lookSpeed * this.offsetY;
        this.pitch = Math.min(
          Math.PI / 2 - 0.01,
          Math.max(-Math.PI / 2 + 0.01, this.pitch)
        );
      }

      this.offsetX /= 2;
      this.offsetY /= 2;
    }

    this.observer.setDirection(this.pitch, this.yaw);
  }

  addMouseEventHandlers(): void {
    this.domElement.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });

    this.domElement.addEventListener("mousemove", (event: Event) => {
      const mouseEvent = event as MouseEvent;

      // Calculate moved position
      if (this.mouseDragOn) {
        let newX: number, newY: number;

        if (!isHTMLElement(this.domElement)) {
          newX = mouseEvent.pageX - this.viewHalfX;
          newY = mouseEvent.pageY - this.viewHalfY;
        } else {
          newX = mouseEvent.pageX - this.domElement.offsetLeft - this.viewHalfX;
          newY = mouseEvent.pageY - this.domElement.offsetTop - this.viewHalfY;
        }

        this.offsetX = newX - this.lastX;
        this.offsetY = newY - this.lastY;
        this.lastX = newX;
        this.lastY = newY;
      }
    });

    this.domElement.addEventListener("mousedown", (event: Event) => {
      const mouseEvent = event as MouseEvent;

      if (isHTMLElement(this.domElement)) {
        this.domElement.focus();
      }

      mouseEvent.preventDefault();
      mouseEvent.stopPropagation();
      this.mouseDragOn = true;

      // Remember current mouse position
      if (!isHTMLElement(this.domElement)) {
        this.lastX = mouseEvent.pageX - this.viewHalfX;
        this.lastY = mouseEvent.pageY - this.viewHalfY;
      } else {
        this.lastX =
          mouseEvent.pageX - this.domElement.offsetLeft - this.viewHalfX;
        this.lastY =
          mouseEvent.pageY - this.domElement.offsetTop - this.viewHalfY;
      }
    });

    this.domElement.addEventListener("mouseup", (event: Event) => {
      const mouseEvent = event as MouseEvent;

      mouseEvent.preventDefault();
      mouseEvent.stopPropagation();

      this.mouseDragOn = false;
      this.offsetX = 0;
      this.offsetY = 0;
    });
  }
}
