# waves_balance

### Diseño del Juego Zanahoria Defense (TD Híbrido) para Niños Autistas/TDAH

#### Tarea: Propón un diseño de oleadas y balance para 10 días/noches de Zanahoria Defense (TD híbrido).

##### Parámetros JSON-like

```json
{
  "dias": {
    "1": {
      "enemigos": [
        { "tipo": "sombra_rápida", "cantidad": 3, "vida": 50, "velocidad": 2 },
        { "tipo": "sombra_lenta", "cantidad": 1, "vida": 70, "velocidad": 4 }
      ],
      "recompensa": {
        "semillas": 3,
        "consejo": "Utiliza tu velocidad para disminuir la velocidad de los enemigos."
      },
      "modo_calma": false
    },
    // Agrega más días si es necesario
  }
}
```

#### Explicación del Diseño

1. **Dias del Juego:**
   - El juego se desarrollará durante 10 días, pero puedes ajustar el número de días según sea necesario.
   - En cada día, los enemigos serán generados y actualizados según las reglas establecidas.

2. **Enemigos:**
   - Cada día, se generarán diferentes enemigos para mantener la diversidad del juego.
   - Los tipos de enemigos incluirán:
     - **Sombra rápida:** Velocidad alta, vida baja y poco daño.
     - **Sombra lenta/tanque:** Velocidad baja, vida alta y más daño, pero un poco más difícil de disminuir la velocidad.

3. **Cantidad de Enemigos:**
   - La cantidad de enemigos generados cada día se ajustará según el nivel del jugador.
   - Por ejemplo, en el primer día podrían haber 10 sombras rápidas y una sombra lenta/tanque, mientras que en el segundo día podrían haber menos enemigos.

4. **Vida/Velocidad Relativa:**
   - La vida de los enemigos varía según su tipo. Por ejemplo, las sombras rápidas podrían tener una vida de 50, mientras que las sombras lenta/tanques podrían tener una vida de 70.
   - La velocidad de los enemigos puede variar dependiendo del tipo, pero generalmente será más alta para las sombras rápidas y más baja para las sombras lenta/tanque.

5. **Recompensa:**
   - Para cada enemigo derrotado, el jugador ganará semillas y consejo táctico.
   - Los semillas pueden ser usadas para aumentar la velocidad de los jugadores, mientras que el consejo táctico puede ayudar a los jugadores a disminuir la velocidad de los enemigos.

6. **Modo Calma:**
   - El modo calma permite al jugador controlar su velocidad más fácilmente, lo que puede ser útil para niños autistas/TDAH.
   - Si se activa el modo calma, las sombras rápidas tendrán una velocidad más baja y los enemigos tendrán menos daño.

### Salida

1. **Tabla Markdown:**
   ```markdown
   | Dia       | Enemigos                   | Recompensa           | Modo Calma |
   |------------|-----------------------------|--------------------|--------------|
   | 1          | 3 sombras rápidas, 1 sombra lenta/tanque | 3 semillas, consejo táctico | No            |
   | 2          | 5 sombras rápidas, 2 sombras lenta/tanques | 5 semillas, consejo táctico | Si           |
   | ...        | ...                        | ...                | ...         |
   ```

2. **Notas JSON-like:**
   ```json
   {
     "dias": {
       "1": {
         "enemigos": [
           { "tipo": "sombra_rápida", "cantidad": 3, "vida": 50, "velocidad": 2 },
           { "tipo": "sombra_lenta", "cantidad": 1, "vida": 70, "velocidad": 4 }
         ],
         "recompensa": {
           "semillas": 3,
           "consejo": "Utiliza tu velocidad para disminuir la velocidad de los enemigos."
         },
         "modo_calma": false
       },
       // Agrega más días si es necesario
     }
   }
   ```

Este diseño se puede adaptar según las necesidades del juego y el contexto específico.
