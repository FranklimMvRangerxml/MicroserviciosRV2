import express from "express";
import { Puertos } from "../ports.js";

const app = express();
app.use(express.json());

app.get("/info3", (req, res) => {
  res.json({ servicio: "Servicio Dasboarth", puerto: 3003 });
});

app.listen(Puertos[2], () => {
  console.log(`✅ Gateway corriendo en puerto ${Puertos[2]}`);
});
