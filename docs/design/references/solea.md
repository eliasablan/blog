# Solea · referencia para el prototipo

Valores observados en el CSS de la [portada de Solea](https://solea-dj.com/). Las medidas en píxeles suponen una raíz de 16 px.

## Tipografía

| Uso           | Familia y peso                | Tamaño                                   | Interlineado | Espaciado |
| ------------- | ----------------------------- | ---------------------------------------- | ------------ | --------- |
| Portada XXL   | PP Supply Sans Ultralight 200 | `clamp(4.5rem, 1.6rem + 12.4vw, 16rem)`  | 0.82         | −0.05 em  |
| Titular XL    | PP Supply Sans Ultralight 200 | `clamp(3.25rem, 1.9rem + 5.8vw, 8.5rem)` | 0.92         | −0.035 em |
| Introducción  | Inter 400                     | 20–28 px                                 | 1.3          | −0.02 em  |
| Texto         | Inter 400                     | 15 px                                    | 1.5          | −0.006 em |
| Pie de imagen | Inter 400                     | 13 px                                    | 1.4          | 0.004 em  |

Las etiquetas usan Inter 500 y la marca 600. [Inter](https://rsms.me/inter/) se distribuye bajo [OFL](https://github.com/rsms/inter/blob/master/LICENSE.txt). Para incrustar [PP Supply Sans](https://pangrampangram.com/products/supply-sans), consultar la [licencia web de la fundición](https://pangrampangram.com/pages/faq).

## Color

| Función                        | Valores                                       |
| ------------------------------ | --------------------------------------------- |
| Fondo y superficies            | `#000000` · `#1a1816` · `#2a2724` · `#37332f` |
| Línea y contorno               | `#37332f` · `#4f4a44`                         |
| Texto principal y secundario   | `#ced0c3` al 100 % y al 70 %                  |
| Leyendas y elementos atenuados | `#8c857c` · `#6b655e`                         |
| Estado activo y fondo activo   | `#e2411a` al 100 % y al 12 %                  |
| Graves, medios y agudos        | `#4c7be0` · `#846642` · `#e2411a`             |

## Composición y movimiento

- Retícula de 4 columnas, 8 desde 720 px y 12 desde 1100 px. Ancho máximo de 1680 px y líneas de lectura de hasta 38 rem.
- Márgenes de 16 a 48 px, separación de columnas de 12 a 24 px y espacio entre secciones de 72 a 144 px. Radios de 2 y 4 px.
- El cambio al pasar el puntero tarda 90 ms al entrar y 160 ms al salir con `cubic-bezier(.25, 1, .5, 1)`. Microinteracciones de 120 ms y revelados de 1.1 s.
