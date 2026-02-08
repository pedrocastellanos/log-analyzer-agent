# 🔍 Agente Analizador de Logs

Una herramienta inteligente de análisis de logs que actúa como un Ingeniero Senior de Fiabilidad del Sitio (SRE). Esta aplicación permite a los usuarios subir archivos de log y recibir insights impulsados por IA, identificando errores, explicando las causas raíz probables y sugiriendo pasos para remediarlos.

## ✨ Características

- **Análisis con IA**: Utiliza modelos GPT de OpenAI (vía `gpt-4o-mini`) para interpretar logs de aplicación complejos.
- **Procesamiento por Fragmentos**: Divide automáticamente archivos de log grandes en fragmentos manejables para asegurar un análisis completo sin superar los límites de tokens.
- **Manejo Seguro**: Las claves de API de OpenAI son introducidas por el usuario y procesadas de forma segura. Opción para guardar localmente en el navegador (`localStorage`) para mayor comodidad.
- **Procesamiento Paralelo**: Analiza múltiples segmentos de logs simultáneamente para obtener resultados rápidos.
- **Interfaz Moderna**: Interfaz limpia y responsiva con soporte para arrastrar y soltar archivos y retroalimentación en tiempo real.

## 🛠️ Tecnologías Usadas

- **Backend**: Node.js, Express.js
- **Integración IA**: [LangChain.js](https://js.langchain.com/), OpenAI API
- **Manejo de Archivos**: Multer
- **Frontend**: HTML5, CSS, JavaScript Vanilla
- **Contenedores**: Docker

## 🚀 Comenzando

### Prerrequisitos

- Node.js (v18 o superior recomendado)
- Una [Clave de API de OpenAI](https://platform.openai.com/api-keys)

### Instalación Local

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/pedrocastellanos/log-analyzer-agent.git
   cd log-analyzer-agent
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o si usas pnpm
   pnpm install
   ```

3. **Iniciar el servidor**
   ```bash
   node index.js
   ```

4. **Acceder a la aplicación**
   Abre tu navegador y ve a `http://localhost:3000`.

### 🐳 Uso con Docker

También puedes ejecutar la aplicación aislada en un contenedor.

1. **Construir la imagen**
   ```bash
   docker build -t log-analyzer-agent .
   ```

2. **Correr el contenedor**
   ```bash
   docker run -p 3000:3000 log-analyzer-agent
   ```
