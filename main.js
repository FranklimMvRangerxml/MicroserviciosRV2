// main.js
import { fork } from "child_process";
import { ThreadPool } from "./Workers8/pool.js";

// ---------------------------
// 🟢 INICIANDO MICROSERVICIOS
// ---------------------------
console.log("✅ Iniciando microservicios...");

// microservicio A
fork("./MserviceR1Auth/Micro1.js");

// microservicio B
fork("./MserviceR2Dasboarth/Micro2.js");

// gateway
fork("./gateway/index.js");

// ---------------------------
// 🟣 THREAD POOL - 8 WORKERS
// ---------------------------
console.log("✅ Iniciando ThreadPool con 8 workers...");

const pool = new ThreadPool(8);

// Ejemplo de uso:
const tareasPrueba = [1, 2, 3];

Promise.all(tareasPrueba.map(n => pool.run(n)))
  .then((r) => {
    console.log("✅ Resultados de tareas pesadas:", r);
  })
  .catch(console.error);
