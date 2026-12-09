# audio_regulation_lydian

_model: qwen2.5-coder:1.5b_

¡Claro! Aquí tienes una guía para diseñar un mapa de audio/sonificación suave y reguladora:

### Tabla de Eventos → Sonido

1. **Plantar**: Cues suaves para indicar que se está plantando la zanahoria.
2. **Impacto**: Algunas sonancias suaves para representar el impacto de los slimes o pikuniku.
3. **Eliminar**: Sonancias suaves para indicar que un monstrito ha sido eliminado.
4. **Daño a la Zanahoria**: Sonancias suaves para representar el daño causado a la zanahoria.
5. **Aviso de Jefe/OLEada**: Algunas sonancias suaves para indicar que hay una oleada de monstritos.
6. **Victoria de Noche**: Sonancias suaves para indicar que se ha ganado la noche.
7. **Level-Up**: Sonancias suaves para indicar el nivel de victoria.
8. **Habilidad Rítmica**: Sonancias suaves para representar la habilidad rítmica.
9. **Reintento Suave**: Sonancias suaves para representar el reintento.

### Snippets Conceptuales Web Audio + AVAudioEngine/GentleSynth

#### 1. Plantar
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 2. Impacto
- Cues suaves: `sineWave(600, duration: 0.1)`
- Envolvente suave: `envolve(sineWave(600, duration: 0.1), attackTime: 0.2, decayTime: 0.8)`

#### 3. Eliminar
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 4. Daño a la Zanahoria
- Cues suaves: `sineWave(600, duration: 0.1)`
- Envolvente suave: `envolve(sineWave(600, duration: 0.1), attackTime: 0.2, decayTime: 0.8)`

#### 5. Aviso de Jefe/OLEada
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 6. Victoria de Noche
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 7. Level-Up
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 8. Habilidad Rítmica
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

#### 9. Reintento Suave
- Cues suaves: `sineWave(440, duration: 0.5)`
- Envolvente suave: `envolve(sineWave(440, duration: 0.5), attackTime: 0.2, decayTime: 0.8)`

### Guía Armónica Lydian/Calmada

1. **Cuerda Central**: Cuerda central de 360 Hz con un envolvente suave.
2. **Cuerdas Secundarias**: Cuerdas secundarias de 440, 528 y 616 Hz con envolventes suaves.
3. **Cuerdas Terciarias**: Cuerdas terciarias de 700, 784, 868 y 952 Hz con envolventes suaves.

### Volúmenes y Toggles

- **Audio On/Off**: Toggle para activar/desactivar el sonido.
