# avant_garden_defense_strengthen

_model: qwen2.5-coder:1.5b_

### Tarea: Modificaciones para Fortalecer la Defensa macOS

#### 1. Modo Reto/Calma

- **DefenderRole**: Agregar un nuevo rol llamado `pikuniku` que sea una versión más sofisticada de `pikuniku`.
- **Defender**: Actualizar el constructor de `Defender` para incluir la nueva habilidad.
- **DefenseSim**: Añadir un método para manejar el estado del modo reto/calma, como un booleano y actualizarlo según los eventos.

#### 2. Modo Infinito

- **WavePlan**: Agregar una estructura de datos para representar el plan de batalla infinito.
- **DefenseSim**: Implementar la lógica para generar nuevos enemigos y mantener un registro de los ataques anteriores.
- **DefenseView**: Actualizar la interfaz para mostrar información sobre el estado del plan de batalla.

#### 3. Jefes/Elites

- **Pest**: Agregar una nueva estructura de datos para representar a los jefes/elites.
- **DefenseSim**: Implementar la lógica para manejar los enemigos jefes/elites, como un sistema de niveles y habilidades específicas.
- **DefenseView**: Actualizar la interfaz para mostrar información sobre los enemigos jefes/elites.

#### 4. Upgrades/Evoluciones/Sinergias

- **DefenseLevelUpChoice**: Agregar una estructura de datos para representar las opciones de upgrading/sinergias.
- **DefenseSim**: Implementar la lógica para manejar los niveles y habilidades de los defensores, como un sistema de upgrades y sinergías específicas.
- **DefenseView**: Actualizar la interfaz para mostrar información sobre los niveles y habilidades de los defensores.

#### 5. Economía/Esencia

- **Essence**: Agregar una estructura de datos para representar la economía del juego.
- **DefenseSim**: Implementar la lógica para manejar el sistema de economía, como un sistema de puntos de energía y habilidades.
- **DefenseView**: Actualizar la interfaz para mostrar información sobre la economía.

#### 6. Autosave en Momentos Claves

- **DefenseSim**: Agregar una estructura de datos para representar los eventos importantes del juego.
- **DefenseSim**: Implementar la lógica para manejar el autosave, como un sistema que guarda el estado del juego cada cierto tiempo.

#### 7. Toggles Calm/Low-FX en UI

- **DefenseView**: Agregar botones para activar/desactivar el modo calma y el bajo efecto de sonido.
- **AppMain**: Actualizar la lógica para manejar los toggles del modo calma y el bajo efecto de sonido.

#### 8. Cues de Audio por Evento

- **DefenseSim**: Agregar un sistema para emitir cuelos de audio en respuesta a eventos específicos.
- **AppMain**: Actualizar la lógica para manejar los cuelos de audio en respuesta a eventos específicos.

#### 9. Mejor Telegráfica y HUD

- **DefenseView**: Actualizar la interfaz para mostrar información sobre los defensores, enemigos, drops, pulses, y otros elementos.
- **AppMain**: Actualizar la lógica para manejar el HUD, como un sistema que muestra información sobre los defensores, enemigos, drops, pulses, y otros elementos.

#### 10. Persistencia backward-compatible

- **DefenseSim**: Agregar una estructura de datos para representar el estado del juego.
- **AppMain**: Actualizar la lógica para manejar la persistencia backward-compatible, como un sistema que guarda el estado del juego en formato JSON y lo recupera cuando se inicie el juego.

### Architectura

1. **Modelo (DefenseModel.swift)**: Contiene los datos principales del juego, como los defensores, enemigos, drops, pulses, etc.
2. **Simulador (DefenseSim.swift)**: Contiene la lógica para manejar el comportamiento del
