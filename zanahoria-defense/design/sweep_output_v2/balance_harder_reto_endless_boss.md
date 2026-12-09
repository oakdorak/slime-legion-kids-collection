# balance_harder_reto_endless_boss

_model: qwen2.5-coder:1.5b_

### Balance y Escalado del Modelo de Defensa

#### Modo CALMA (Ritmo Protector)

- **HP/velocidad/daño relativo:**
  - **Defender:** 12-15 daño, 85-90 velocidad, 4-6 HP.
  - **Pest:** 10-15 daño, 135-150 velocidad, 2-3 HP.

- **Intervalos de Spawn:**
  - **Defender:** 5-10 segundos entre cada planta.
  - **Pest:** 7-14 segundos entre cada planta.

- **Recompensas:**
  - **Semillas:** 2-3 semillas por planta.
  - **Especia:** 1-2 especias por planta.

- **Economía:**
  - **Defender:** 3-4 seeds por planta.
  - **Pest:** 4-5 seeds por planta.

#### Modo RETO (Más Presión pero Justo)

- **HP/velocidad/daño relativo:**
  - **Defender:** 18-20 daño, 90-100 velocidad, 6-7 HP.
  - **Pest:** 20-25 daño, 150-160 velocidad, 4-5 HP.

- **Intervalos de Spawn:**
  - **Defender:** 3-5 segundos entre cada planta.
  - **Pest:** 5-7 segundos entre cada planta.

- **Recompensas:**
  - **Semillas:** 4-6 semillas por planta.
  - **Especia:** 2-3 especias por planta.

- **Economía:**
  - **Defender:** 4-5 seeds por planta.
  - **Pest:** 5-6 seeds por planta.

#### Jefes/Elites

- **Jefes (5 Olas):**
  - **Nombre:** Zanahoria Defender
  - **HP:** 120-130 HP
  - **Velocidad:** 90-100 m/s
  - **Daño:** 20-25 daño
  - **Intervalo de Spawn:** 7-8 segundos

- **Elites (10 Olas):**
  - **Nombre:** Zanahoria Elite
  - **HP:** 160-180 HP
  - **Velocidad:** 95-110 m/s
  - **Daño:** 30-40 daño
  - **Intervalo de Spawn:** 5-6 segundos

### Reglas Endless

- **Economía:**
  - **Defender:** 2 seeds por planta.
  - **Pest:** 3 seeds por planta.

- **Recompensas:**
  - **Semillas:** 10-12 semillas por planta.
  - **Especia:** 1-2 especias por planta.

- **Intervalos de Spawn:**
  - **Defender:** 5-7 segundos entre cada planta.
  - **Pest:** 7-9 segundos entre cada planta.

### Fichas de Jefes y Elites

#### Jefes (3)

1. **Zanahoria Defender**:
   - HP: 120-130
   - Velocidad: 90-100 m/s
   - Daño: 20-25

2. **Zanahoria Elite**:
   - HP: 160-180
   - Velocidad: 95-110 m/s
   - Daño: 30-40

3. **Zanahoria Defender (Reinforced)**:
   - HP: 130-140
   - Velocidad: 92-102 m/s
   - Daño: 25-30

#### Elites (2)

1. **Zanahoria Elite (Reinforced)**:
   - HP: 180-200
   - Velocidad: 100-110 m/s
   - Daño: 40-45

2. **Zanahoria Elite (Reinforced)**:
   - HP: 210-230
   - Velocidad: 105-115 m/s
   - Daño: 50-60

### Parámetros JSON-like para Ambos Motores

#### Web (index.html)

```json
{
  "width": 920,
  "height": 540,
  "centerX": 460,
  "centerY": 270,
  "carrotRadius": 22,
  "seedCosts": {
    "blob": 3,
    "pikuniku": 4,
    "muro": 2
  },
