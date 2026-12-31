import { Router } from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import { PDFDocument } from "pdf-lib";
import { createClient } from "@supabase/supabase-js";
import { parsePages } from "./pages.js";

const PRINT = { bw: 2, colour: 10 };
const ITEMS = { pen: ["Blue pen", 10], file: ["Project file", 25], sheets: ["A4 sheets (10)", 15] };
const TYPES = { "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg" };

export default function orderRoutes(db) {
  const router = Router();
  const files = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY)
    .storage.from("documents");
  // Keep the upload in memory, 10 MB at most
  const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

  // Check the login token and role
  const only = (role) => (req, res, next) => {
    try {
      req.user = jwt.verify(req.headers.authorization?.split(" ")[1], process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: "Please log in again" });
    }
    if (req.user.role !== role) return res.status(403).json({ error: "Not allowed" });
    next();
  };

  router.get("/shops", only("student"), async (req, res) => {
    const r = await db.query("select id, shop_name from users where role = 'shop' order by shop_name");
    res.json(r.rows);
  });

  router.post("/orders", only("student"), upload.single("file"), async (req, res) => {
    const { shopId, copies,colour,bw, type, note, cart } = req.body;
    const ext = TYPES[req.file?.mimetype];
    const c = Number(copies);
    const shop = await db.query("select shop_name from users where id = $1 and role = 'shop'", [Number(shopId) || 0]);
    if (!shop.rowCount || !ext || !Number.isInteger(c) || c < 1 || c > 100) {
      return res.status(400).json({ error: "Check the order details" });
    }

    // Count pages on the server (an image is 1 page)
    let pages = 1;
    if (ext === "pdf") {
      try {
        const colourList = parsePages(colour,pages);
        const bwList=parsePages(bw,pages);
        if(!colourList||!bwList||colourList.some((n)=>bwList.includes(n))||!(colourList.length+bwList.length)){
          return res.status(400).json({error:"Check the page numbers"});
        }
        let total=(colourList.length*PRINT.colour+bwList.length*PRINT.bw)*c;
      } catch {
        return res.status(400).json({ error: "This PDF is locked or damaged" });
      }
    }

    // Work out the bill
    let total = pages * c * PRINT[type];
    const chosen = JSON.parse(cart || "{}");
    const list = [];
    for (const [id, [name, price]] of Object.entries(ITEMS)) {
      const qty = Number(chosen[id]) || 0;
      if (Number.isInteger(qty) && qty > 0 && qty <= 50) {
        total += qty * price;
        list.push(`${name} × ${qty}`);
      }
    }
    const advance = total < 30 ? total : Math.ceil(total / 2);

    // Save the file, then the order
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await files.upload(path, req.file.buffer, { contentType: req.file.mimetype });
    if (error) return res.status(500).json({ error: "Upload failed" });

    const r = await db.query(
  `insert into orders (student_id, shop_id, file_name, file_path, pages, copies, print_type, note, stationery, total, advance, colour_pages, bw_pages)
   values ($1,$2,$3,$4,$5,$6,'mixed',$7,$8,$9,$10,$11,$12) returning id`,
  [req.user.id, shopId, req.file.originalname, path, pages, c, note, list.join(", "), total, advance, colour, bw]
);
    res.status(201).json({ code: shop.rows[0].shop_name.slice(0, 3).toUpperCase() + "-" + r.rows[0].id });
  });

  router.get("/orders", only("shop"), async (req, res) => {
    const r = await db.query("select * from orders where shop_id = $1 order by id", [req.user.id]);
    res.json(r.rows);
  });

  // A private link to the file, valid for 60 seconds
  router.get("/orders/:id/file", only("shop"), async (req, res) => {
    const r = await db.query("select file_path from orders where id = $1 and shop_id = $2", [req.params.id, req.user.id]);
    const { data, error } = await files.createSignedUrl(r.rows[0]?.file_path || "none", 60);
    if (error) return res.status(404).json({ error: "File not available" });
    res.json({ url: data.signedUrl });
  });

  router.patch("/orders/:id", only("shop"), async (req, res) => {
    const r = await db.query(
      `update orders set status = case status
         when 'New' then 'Printing' when 'Printing' then 'Ready' else 'Collected' end
       where id = $1 and shop_id = $2 and status = $3 and status <> 'Collected'
       returning status, file_path`,
      [req.params.id, req.user.id, req.body.status]
    );
    // Delete the document once it's collected
    const order = r.rows[0];
    if (order?.status === "Collected" && order.file_path) await files.remove([order.file_path]);
    res.json({ ok: true });
  });

  return router;
}