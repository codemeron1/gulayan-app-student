import express from "express";
import cors from "cors";

const PORT = process.env.PORT || 4000;
const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);
//done
app.use(express.json());

const plants = [
  {
    id: 1,
    name: "Malunggay",
    variety: "Malunggay Local",
    estimated_count: 420,
    date_planted: "2026-05-02T08:30:00.000Z",
  },
  {
    id: 2,
    name: "Kangkong",
    variety: "Water Spinach",
    estimated_count: 185,
    date_planted: "2026-05-03T09:45:00.000Z",
  },
  {
    id: 3,
    name: "Talbos ng Kamote",
    variety: "Sweet Potato Leaves",
    estimated_count: 250,
    date_planted: "2026-04-28T07:15:00.000Z",
  },
];

app.get("/api/plants", (req, res) => {
  return res.json({ data: plants });
});

app.get("/api/plants/:id", (req, res) => {
  const plant = plants.find((item) => item.id === Number(req.params.id));
  if (!plant) {
    return res.status(404).json({ message: "Plant not found." });
  }
  return res.json({ data: plant });
});

app.listen(PORT, () => {
  console.log(`Gulayan backend running on http://localhost:${PORT}`);
});