/**
 * WebGL shader utilities for image processing
 * These shaders run on the GPU for efficient real-time image processing
 */

// Vertex shader - simple pass-through
export const vertexShaderSource = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
  }
`;

// Base fragment shader with all filter operations
export const fragmentShaderSource = `
  precision mediump float;
  
  varying vec2 v_texCoord;
  uniform sampler2D u_image;
  
  // Filter uniforms
  uniform float u_brightness;
  uniform float u_contrast;
  uniform float u_saturation;
  uniform float u_hue;
  uniform float u_sepia;
  uniform float u_vignetteIntensity;
  uniform float u_vignetteRadius;
  uniform float u_grainIntensity;
  uniform float u_time;
  
  // Curves adjustment
  uniform float u_shadows;
  uniform float u_midtones;
  uniform float u_highlights;
  
  // Helper function: RGB to HSL
  vec3 rgb2hsl(vec3 color) {
    float maxC = max(max(color.r, color.g), color.b);
    float minC = min(min(color.r, color.g), color.b);
    float l = (maxC + minC) / 2.0;
    
    if (maxC == minC) {
      return vec3(0.0, 0.0, l);
    }
    
    float d = maxC - minC;
    float s = l > 0.5 ? d / (2.0 - maxC - minC) : d / (maxC + minC);
    float h;
    
    if (maxC == color.r) {
      h = (color.g - color.b) / d + (color.g < color.b ? 6.0 : 0.0);
    } else if (maxC == color.g) {
      h = (color.b - color.r) / d + 2.0;
    } else {
      h = (color.r - color.g) / d + 4.0;
    }
    h /= 6.0;
    
    return vec3(h, s, l);
  }
  
  // Helper function: HSL to RGB
  float hue2rgb(float p, float q, float t) {
    if (t < 0.0) t += 1.0;
    if (t > 1.0) t -= 1.0;
    if (t < 1.0/6.0) return p + (q - p) * 6.0 * t;
    if (t < 1.0/2.0) return q;
    if (t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;
    return p;
  }
  
  vec3 hsl2rgb(vec3 hsl) {
    if (hsl.y == 0.0) {
      return vec3(hsl.z);
    }
    
    float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
    float p = 2.0 * hsl.z - q;
    
    return vec3(
      hue2rgb(p, q, hsl.x + 1.0/3.0),
      hue2rgb(p, q, hsl.x),
      hue2rgb(p, q, hsl.x - 1.0/3.0)
    );
  }
  
  // Random function for grain
  float random(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }
  
  // Curves adjustment function
  float adjustCurves(float value, float shadows, float midtones, float highlights) {
    float shadow = smoothstep(0.0, 0.333, value);
    float midtone = smoothstep(0.333, 0.666, value) * (1.0 - smoothstep(0.333, 0.666, value));
    float highlight = smoothstep(0.666, 1.0, value);
    
    return value + 
           shadows * (1.0 - shadow) * 0.1 +
           midtones * midtone * 0.1 +
           highlights * highlight * 0.1;
  }
  
  void main() {
    vec4 color = texture2D(u_image, v_texCoord);
    vec3 rgb = color.rgb;
    
    // Apply brightness
    rgb += u_brightness;
    
    // Apply contrast
    rgb = (rgb - 0.5) * (1.0 + u_contrast) + 0.5;
    
    // Apply saturation and hue
    vec3 hsl = rgb2hsl(rgb);
    hsl.y *= (1.0 + u_saturation);
    hsl.x += u_hue;
    rgb = hsl2rgb(hsl);
    
    // Apply sepia
    if (u_sepia > 0.0) {
      vec3 sepiaColor = vec3(
        dot(rgb, vec3(0.393, 0.769, 0.189)),
        dot(rgb, vec3(0.349, 0.686, 0.168)),
        dot(rgb, vec3(0.272, 0.534, 0.131))
      );
      rgb = mix(rgb, sepiaColor, u_sepia);
    }
    
    // Apply curves
    rgb.r = adjustCurves(rgb.r, u_shadows, u_midtones, u_highlights);
    rgb.g = adjustCurves(rgb.g, u_shadows, u_midtones, u_highlights);
    rgb.b = adjustCurves(rgb.b, u_shadows, u_midtones, u_highlights);
    
    // Apply vignette
    if (u_vignetteIntensity > 0.0) {
      vec2 center = v_texCoord - 0.5;
      float dist = length(center);
      float vignette = 1.0 - smoothstep(u_vignetteRadius, u_vignetteRadius + 0.3, dist);
      rgb *= mix(1.0, vignette, u_vignetteIntensity);
    }
    
    // Apply grain
    if (u_grainIntensity > 0.0) {
      float grain = random(v_texCoord + u_time) - 0.5;
      rgb += grain * u_grainIntensity * 0.1;
    }
    
    // Clamp values
    rgb = clamp(rgb, 0.0, 1.0);
    
    gl_FragColor = vec4(rgb, color.a);
  }
`;

/**
 * Create and compile a shader
 */
export function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  
  return shader;
}

/**
 * Create a shader program from vertex and fragment shaders
 */
export function createProgram(gl, vertexShader, fragmentShader) {
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  
  return program;
}

/**
 * Initialize WebGL context and program
 */
export function initWebGL(canvas) {
  const gl = canvas.getContext('webgl', {
    preserveDrawingBuffer: true,
    premultipliedAlpha: false,
  });
  
  if (!gl) {
    console.error('WebGL not supported');
    return null;
  }
  
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  
  if (!vertexShader || !fragmentShader) {
    return null;
  }
  
  const program = createProgram(gl, vertexShader, fragmentShader);
  
  if (!program) {
    return null;
  }
  
  // Set up geometry (full-screen quad)
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,
    1, -1,
    -1, 1,
    1, 1,
  ]), gl.STATIC_DRAW);
  
  const texCoordBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    0, 1,
    1, 1,
    0, 0,
    1, 0,
  ]), gl.STATIC_DRAW);
  
  return {
    gl,
    program,
    positionBuffer,
    texCoordBuffer,
  };
}

/**
 * Create a texture from an image
 */
export function createTexture(gl, image) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  
  // Set texture parameters
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  
  // Upload image to texture
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  
  return texture;
}

/**
 * Apply filters and render to canvas
 */
export function renderWithFilters(webglContext, texture, filters) {
  const { gl, program, positionBuffer, texCoordBuffer } = webglContext;
  
  gl.useProgram(program);
  
  // Set up position attribute
  const positionLocation = gl.getAttribLocation(program, 'a_position');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  
  // Set up texture coordinate attribute
  const texCoordLocation = gl.getAttribLocation(program, 'a_texCoord');
  gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
  gl.enableVertexAttribArray(texCoordLocation);
  gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);
  
  // Bind texture
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(gl.getUniformLocation(program, 'u_image'), 0);
  
  // Calculate combined filter values
  const combined = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    hue: 0,
    sepia: 0,
    vignetteIntensity: 0,
    vignetteRadius: 0.5,
    grainIntensity: 0,
    shadows: 0,
    midtones: 0,
    highlights: 0,
  };
  
  for (const filter of filters) {
    if (!filter.enabled) continue;
    
    switch (filter.type) {
      case 'brightness':
        combined.brightness += (filter.params.value || 0) / 100;
        break;
      case 'contrast':
        combined.contrast += (filter.params.value || 0) / 100;
        break;
      case 'saturation':
        combined.saturation += (filter.params.value || 0) / 100;
        break;
      case 'hue':
        combined.hue += (filter.params.value || 0) / 360;
        break;
      case 'sepia':
        combined.sepia = Math.max(combined.sepia, (filter.params.intensity || 0) / 100);
        break;
      case 'vignette':
        combined.vignetteIntensity = Math.max(combined.vignetteIntensity, (filter.params.intensity || 0) / 100);
        combined.vignetteRadius = filter.params.radius || 0.5;
        break;
      case 'grain':
        combined.grainIntensity = Math.max(combined.grainIntensity, (filter.params.intensity || 0) / 100);
        break;
      case 'curves':
        combined.shadows += (filter.params.shadows || 0) / 100;
        combined.midtones += (filter.params.midtones || 0) / 100;
        combined.highlights += (filter.params.highlights || 0) / 100;
        break;
    }
  }
  
  // Set uniforms
  gl.uniform1f(gl.getUniformLocation(program, 'u_brightness'), combined.brightness);
  gl.uniform1f(gl.getUniformLocation(program, 'u_contrast'), combined.contrast);
  gl.uniform1f(gl.getUniformLocation(program, 'u_saturation'), combined.saturation);
  gl.uniform1f(gl.getUniformLocation(program, 'u_hue'), combined.hue);
  gl.uniform1f(gl.getUniformLocation(program, 'u_sepia'), combined.sepia);
  gl.uniform1f(gl.getUniformLocation(program, 'u_vignetteIntensity'), combined.vignetteIntensity);
  gl.uniform1f(gl.getUniformLocation(program, 'u_vignetteRadius'), combined.vignetteRadius);
  gl.uniform1f(gl.getUniformLocation(program, 'u_grainIntensity'), combined.grainIntensity);
  gl.uniform1f(gl.getUniformLocation(program, 'u_time'), performance.now() / 1000);
  gl.uniform1f(gl.getUniformLocation(program, 'u_shadows'), combined.shadows);
  gl.uniform1f(gl.getUniformLocation(program, 'u_midtones'), combined.midtones);
  gl.uniform1f(gl.getUniformLocation(program, 'u_highlights'), combined.highlights);
  
  // Draw
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
