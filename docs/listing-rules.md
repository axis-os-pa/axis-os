\# Listing Rules - AXIS OS



AXIS OS tiene dos tipos de listados:



\---



\# 1. Listado sin personalización



Usado cuando todas las piezas son iguales.



Columnas:



\- size

\- qty



Ejemplo:



| size | qty |

|------|-----|

| M | 10 |

| L | 8 |



\---



\# 2. Listado personalizado



Usado cuando las prendas tienen:

\- nickname

\- número

\- tipo de sangre

\- departamento

\- cargo

\- u otros datos personalizados



Campos base:



\- nickname

\- number

\- size



Campos extra opcionales:



\- custom\_1

\- custom\_2

\- blood\_type

\- department

\- role

\- etc



\---



\# Reglas



\- size siempre es obligatorio

\- nickname es opcional

\- number es opcional

\- custom\_fields es opcional

\- cualquier campo puede estar vacío excepto size



\---



\# Variantes de campos



Cada diseño puede definir sus propios custom fields.



Ejemplos:



\## Equipo deportivo



\- nickname

\- number



\## Empresa



\- department

\- role



\## Evento médico



\- blood\_type

\- allergy



\---



\# Objetivo



El sistema debe permitir:

\- columnas dinámicas

\- campos opcionales

\- exportación sencilla

\- compatibilidad con impresión y producción

