import { Router } from "express";
import supabase from "../config/supabase.js";

const router = Router();

router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("roles")
    .select("id, code, name")
    .limit(1);

  console.log("Error:", error);

  res.json({
    data,
    error,
  });
});

export default router;
