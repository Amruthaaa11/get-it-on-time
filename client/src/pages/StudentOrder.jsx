import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PDFDocument } from "pdf-lib";
import { PRINT_PRICES, STATIONERY } from "../data/prices.js";
import { api } from "../data/api.js";

export default function StudentOrder() {
  const [shops, setShops] = useState([]);
  const [shopId, setShopId] = useState("");
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(0);
  const [copies, setCopies] = useState("1");
  const [type, setType] = useState("bw");
  const [note, setNote] = useState("");
  const [cart, setCart] = useState({});
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api("/shops").then(setShops).catch((e) => setError(e.message));
  }, []);

  // Count the pages when a file is chosen
  async function chooseFile(e) {
    const chosen = e.target.files[0];
    setFile(null);
    setPages(0);
    setError("");
    setOrderId("");
    if (!chosen) return;
    try {
      const isPdf = chosen.type === "application/pdf";
      setPages(isPdf ? (await PDFDocument.load(await chosen.arrayBuffer())).getPageCount() : 1);
      setFile(chosen);
    } catch {
      setError("This PDF is locked or damaged");
    }
  }

  const toNumber = (text) => Math.max(0, Math.floor(Number(text)));
  const printCost = pages * toNumber(copies) * PRINT_PRICES[type];
  const itemsCost = STATIONERY.reduce((sum, i) => sum + i.price * (cart[i.id] || 0), 0);
  const total = printCost + itemsCost;
  const advance = total < 30 ? total : Math.ceil(total / 2);
  const canOrder = shopId && file && toNumber(copies) > 0 && !sending && !orderId;
  const box = "mt-1 w-full border-2 border-ink bg-white p-2";

  async function placeOrder() {
    setSending(true);
    setError("");
    const data = new FormData();
    Object.entries({ shopId, copies, type, note, cart: JSON.stringify(cart), file })
      .forEach(([key, value]) => data.append(key, value));
    try {
      setOrderId((await api("/orders", "POST", data)).code);
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  }

  return (
    <main className="mx-auto max-w-md px-6 py-8">
      <Link to="/" className="underline">Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">New order</h1>

      <label className="mt-4 block font-semibold">
        Shop
        <select value={shopId} onChange={(e) => setShopId(e.target.value)} className={box}>
          <option value="">Choose a shop</option>
          {shops.map((s) => <option key={s.id} value={s.id}>{s.shop_name}</option>)}
        </select>
      </label>

      <label className="mt-4 block font-semibold">
        Your document (PDF, JPG or PNG)
        <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={chooseFile} className={box} />
      </label>
      <p className="mt-1">Pages: {pages}</p>

      <label className="mt-4 block font-semibold">
        Copies
        <input type="number" min="1" max="100" value={copies} className={box}
          onChange={(e) => setCopies(e.target.value)} />
      </label>

      <label className="mt-4 block font-semibold">
        Print type
        <select value={type} className={box} onChange={(e) => setType(e.target.value)}>
          <option value="bw">Black and white (₹{PRINT_PRICES.bw} a page)</option>
          <option value="colour">Colour (₹{PRINT_PRICES.colour} a page)</option>
        </select>
      </label>

      <label className="mt-4 block font-semibold">
        Instructions
        <textarea value={note} onChange={(e) => setNote(e.target.value)} className={box} />
      </label>

      <h2 className="mt-6 text-xl font-extrabold">Stationery</h2>
      {STATIONERY.map((item) => (
        <label key={item.id} className="mt-2 flex items-center justify-between">
          <span>{item.name} (₹{item.price})</span>
          <input type="number" min="0" max="50" value={cart[item.id] ?? 0}
            className="w-20 border-2 border-ink bg-white p-1"
            onChange={(e) => setCart({ ...cart, [item.id]: toNumber(e.target.value) })} />
        </label>
      ))}

      <section className="mt-6 border-2 border-dashed border-ink bg-white p-4">
        <p>Printing: ₹{printCost}</p>
        <p>Stationery: ₹{itemsCost}</p>
        <p className="text-2xl font-extrabold">Total: ₹{total}</p>
        <p>Advance: ₹{advance}</p>
        <p>Pay at pickup: ₹{total - advance}</p>
      </section>

      <button disabled={!canOrder} onClick={placeOrder}
        className="mt-4 w-full border-2 border-ink bg-marker p-3 font-semibold disabled:opacity-40">
        {sending ? "Sending..." : "Place order"}
      </button>
      <p className="mt-3 text-red-700">{error}</p>
      {orderId && <p>Order placed. Your ID is {orderId}. No money was taken.</p>}
    </main>
  );
}