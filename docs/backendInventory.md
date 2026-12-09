Documentación de cambios -- Kiosco Don Ramón

1. Objetivo
Este documento resume los archivos y carpetas agregados o modificados durante la integración del frontend con la API, la conexión con MySQL y la incorporación de carga de imágenes para los productos.

También explica, de manera sencilla, cómo funciona la carga de imágenes mediante Multer.

2. Archivos y carpetas agregados

Backend

  Archivo o carpeta                    Descripción
------------------------------------------------------------------------------------------------------------------------
  backend/package.json               Configuración del proyecto backend y sus dependencias.

  backend/package-lock.json          Registro de las versiones instaladas de las dependencias.

  backend/.env                       Variables de entorno para la conexión con MySQL y la configuración del servidor.

  backend/src/db.js                  Configuración del grupo de conexiones a la base de datos MySQL.

  backend/src/middleware/upload.js   Configuración de Multer para recibir y almacenar imágenes de productos.
  
  backend/uploads/products/          Carpeta donde se guardan los archivos de imagen que se cargan desde el formulario.


Importante: backend/.env contiene información privada, como las credenciales de la base de datos. No debe subirse al repositorio. Se
debe incluir en .gitignore. Para que otros integrantes puedan configurar el proyecto, se puede compartir un archivo de ejemplo como backend/.env.example, sin contraseñas reales.

La carpeta backend/uploads/products/ puede estar vacía al clonar el repositorio. Si se necesita conservarla en Git, se puede agregar un archivo .gitkeep. Las imágenes cargadas durante el uso de la aplicación no tienen por qué incluirse en el repositorio.

Estructura incorporada
backend/
├── package.json
├── package-lock.json
├── .env                  
├── src/
│   ├── db.js
│   └── middleware/
│       └── upload.js
└── uploads/
    └── products/


3. Archivos modificados

Backend

  Archivo                                  Cambios realizados
---------------------------------------------------------------------------------------------
  backend/src/app.js                     Configuración de Express, CORS y publicación de la carpeta de imágenes para que el frontend  
                                         pueda acceder a ellas.

  backend/src/routes/productRoutes.js    Operaciones CRUD de productos y recepción de imágenes mediante Multer en las operaciones de 
                                          creación y edición.

  backend/src/routes/categoryRoutes.js   Operaciones CRUD de categorías conectadas con MySQL.

  backend/src/routes/providerRoutes.js   Operaciones CRUD de proveedores y manejo de baja lógica.

Frontend

  Archivo                                             Cambios realizados
---------------------------------------------------------------------------------------------
  src/services/productService.js                    Comunicación con la API de productos. Prepara los datos y envía formularios con 
                                                      imágenes mediante FormData.

  src/services/categoryService.js                   Comunicación con la API de categorías.

  src/services/providerService.js                   Comunicación con la API de proveedores.

  src/components/common/products/ProductImage.jsx   Visualización de imágenes guardadas en el backend y compatibilidad con las imágenes 
                                                    anteriores del proyecto.

  src/pages/inventory/ProductList.jsx               Adaptación del listado para consultar, crear, editar y eliminar 
                                                    productos mediante la API.

  src/pages/inventory/ProductForm.jsx               Adaptación del formulario para seleccionar una imagen, mostrar una vista previa y     
                                                    enviarla al guardar el producto.

  src/pages/inventory/CategoryList.jsx              Adaptación del listado de categorías para trabajar con las 
                                                    operaciones asíncronas de la API.

  src/pages/inventory/ProviderList.jsx              Adaptación del listado de proveedores para trabajar con la API.

  src/pages/inventory/ProviderForm.jsx              Adaptación del formulario de proveedores para trabajar con la API.



4. Carga de imágenes con Multer

¿Qué problema resuelve?

Inicialmente, los productos mostraban imágenes que ya estaban incluidas en el proyecto. Sin embargo, no existía una manera de adjuntar una imagen nueva desde el formulario al crear un producto o modificar uno existente.

Para incorporar esa posibilidad se utilizó Multer, una herramienta de Node.js que permite recibir archivos enviados desde el frontend.
¿Cómo funciona?

El proceso de carga se realiza de la siguiente manera:

1. Selección: desde el formulario de productos, el usuario selecciona una imagen de su computadora.
2. Preparación del envío: el frontend reúne los datos del producto y el archivo de imagen utilizando FormData.
3. Recepción: el backend recibe la solicitud y Multer procesa el archivo.
4. Validación: se permiten imágenes JPG, PNG y WEBP, con un tamaño máximo de 5 MB.
5. Almacenamiento: Multer guarda el archivo en backend/uploads/products/ y genera un nombre único para evitar coincidencias entre archivos.
6. Registro en MySQL: en la tabla products se almacena la ruta de la imagen, no el archivo completo.
7. Visualización: el backend permite acceder a las imágenes guardadas y el frontend utiliza la ruta almacenada para mostrarlas en el catálogo.

¿Qué ocurre al editar un producto?
Al modificar un producto existen dos posibilidades:
- Si se selecciona una imagen nueva, se guarda el nuevo archivo y se actualiza la ruta de la imagen en la base de datos.
- Si no se selecciona otra imagen, se conserva la ruta que ya tenía el producto.
De esta forma, modificar el precio, el stock o la descripción no provoca que se pierda la imagen existente.

Validaciones implementadas

  Validación                          Resultado
---------------------------------------------------------------------------------------------
  Formato de archivo                  Solo se aceptan JPG, PNG y WEBP.

  Tamaño del archivo                  Se establece un límite de 5 MB.

  Nombre del archivo                  Se genera un nombre único para cada imagen cargada.

Ubicación                           Los archivos se guardan en

backend/uploads/products/.

¿Por qué se guarda la ruta en MySQL y no la imagen completa?
La imagen se almacena como archivo dentro del servidor. En la base de datos se guarda solamente su ubicación.

Esto permite mantener los datos del producto en MySQL y los archivos de imagen en una carpeta del backend, sin almacenar el contenido binario de cada imagen en una columna de la tabla.

5. Pruebas realizadas
Durante la integración se verificó el funcionamiento de las siguientes operaciones:
- Consulta y visualización de productos desde la API.
- Creación, modificación y baja lógica de productos.
- Consulta y operaciones CRUD de categorías.
- Consulta y operaciones CRUD de proveedores.
- Carga de imágenes al crear productos.
- Reemplazo de imágenes al editar productos.
- Conservación de la imagen existente cuando no se selecciona una nueva.
- Visualización de imágenes nuevas y de imágenes anteriores.
- Rechazo de formatos no permitidos.
- Rechazo de imágenes que superan el límite de tamaño establecido.
Las pruebas de carga y modificación de imágenes se realizaron desde el formulario de la aplicación.

6. Consideraciones para el repositorio
Antes de realizar un commit, revisar que:
- backend/.env esté excluido mediante .gitignore.
- Las carpetas node_modules/ estén excluidas.
- No se incluyan imágenes cargadas por los usuarios como datos de uso de la aplicación.
- Se incluyan package.json y package-lock.json para permitir instalar las dependencias.
- Se documenten las variables necesarias en un archivo de ejemplo, como backend/.env.example, sin incluir credenciales privadas.

Para revisar los archivos que Git detecta como nuevos o modificados, ejecutar: git status

7. Resumen
Con estos cambios, el sistema Kiosco Don Ramón conecta las secciones de productos, categorías y proveedores con una API que trabaja con MySQL. Además, se incorporó la posibilidad de adjuntar y reemplazar imágenes de productos mediante Multer, con validaciones de formato y tamaño.

La implementación permite que las imágenes nuevas se almacenen en el backend y que la base de datos conserve únicamente la ruta necesaria para mostrarlas en el frontend.