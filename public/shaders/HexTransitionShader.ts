import * as THREE from "three";

export class HexTransitionShader {
  static createMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        tScene1: { value: null }, // Previous scene texture
        tScene2: { value: null }, // Next scene texture
        progress: { value: 0.0 }, // 0 = scene1, 1 = scene2
        resolution: {
          value: new THREE.Vector2(window.innerWidth, window.innerHeight),
        },
      },
      vertexShader: `
        varying vec2 vUv;
        
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tScene1;
        uniform sampler2D tScene2;
        uniform float progress;
        uniform vec2 resolution;
        
        varying vec2 vUv;
        
        // Smooth 2D noise function
        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f); // Smooth interpolation
          
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        
        // Fractal noise (multiple octaves for smoothness)
        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          float frequency = 1.0;
          
          for(int i = 0; i < 5; i++) {
            value += amplitude * noise(p * frequency);
            frequency *= 2.0;
            amplitude *= 0.5;
          }
          
          return value;
        }
        
        void main() {
          // Center point
          vec2 center = vec2(0.5, 0.5);
          vec2 pos = vUv - center;
          
          // Calculate distance and angle from center
          float dist = length(pos);
          float angle = atan(pos.y, pos.x);
          
          // Create spiral/vortex effect
          float spiral = angle + dist * 10.0 - progress * 6.28318; // 6.28318 = 2*PI
          float wormhole = sin(spiral * 3.0) * 0.5 + 0.5;
          
          // Add radial waves
          float radialWave = sin(dist * 20.0 - progress * 10.0) * 0.5 + 0.5;
          
          // Combine spiral and radial for wormhole effect
          float vortexPattern = mix(wormhole, radialWave, 0.5);
          
          // Create transition threshold
          float threshold = progress;
          float edge = 0.3;
          
          // Mix factor based on vortex pattern and distance
          float mixFactor = smoothstep(threshold - edge, threshold + edge, vortexPattern * (1.0 - dist * 0.5));
          
          // Sample both scenes
          vec4 color1 = texture2D(tScene1, vUv);
          vec4 color2 = texture2D(tScene2, vUv);
          
          // Apply chromatic aberration for wormhole distortion effect
          float aberration = (1.0 - abs(progress - 0.5) * 2.0) * 0.02;
          vec2 offset = normalize(pos) * aberration;
          
          vec4 colorR1 = texture2D(tScene1, vUv + offset);
          vec4 colorG1 = texture2D(tScene1, vUv);
          vec4 colorB1 = texture2D(tScene1, vUv - offset);
          color1 = vec4(colorR1.r, colorG1.g, colorB1.b, 1.0);
          
          vec4 colorR2 = texture2D(tScene2, vUv + offset);
          vec4 colorG2 = texture2D(tScene2, vUv);
          vec4 colorB2 = texture2D(tScene2, vUv - offset);
          color2 = vec4(colorR2.r, colorG2.g, colorB2.b, 1.0);
          
          // Linear blend
          vec4 finalColor = mix(color2, color1, mixFactor);
          
          // Add bright center glow during transition
          float centerGlow = 1.0 - smoothstep(0.0, 0.3, dist);
          float glowStrength = (1.0 - abs(progress - 0.5) * 2.0) * centerGlow * 0.3;
          finalColor.rgb += vec3(glowStrength);
          
          // Brightness compensation
          float blendAmount = 1.0 - abs(mixFactor * 2.0 - 1.0);
          float brightnessBoost = 1.0 + blendAmount * 0.8;
          finalColor.rgb *= brightnessBoost;
          
          finalColor.a = 1.0;
          
          gl_FragColor = finalColor;
        }
      `,
    });
  }
}
