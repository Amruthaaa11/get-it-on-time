// Student order form with a live bill
import { useState } from "react";
import { Link } from "react-router-dom";
import { PRINT_PRICES, STATIONERY } from "../data/prices.js";

export default function StudentOrder() {
  // Values the page remembers
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState("1");
  const [copies, setCopies] = useState("1");
  const [type, setType] = useState("bw");
  const [cart, setCart] = useState({});
  const [orderID,setOrderID]=useState("");
  const[note,setNote]=useState("");

  // Bill calculation
  const toNumber = (text) => Math.max(0, Math.floor(Number(text)));
  const printCost = file ? toNumber(pages) * toNumber(copies) * PRINT_PRICES[type] : 0;
  const itemsCost = STATIONERY.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
  const total = printCost + itemsCost;
  // Full payment under ₹30, otherwise half
  const advance = total < 30 ? total : Math.ceil(total / 2);
  const canOrder = file && toNumber(pages) > 0 && toNumber(copies) > 0;
  const box = "mt-1 w-full border-2 border-ink bg-white p-2";
  // Collect the order details and save them
  function placeOrder() {
  const stationery = STATIONERY.filter((i) => cart[i.id] > 0)
    .map((i) => `${i.name} × ${cart[i.id]}`)
    .join(", ");
  setOrderId(addOrder({ fileName: file.name, pages, copies, type, note, stationery, balance: total - advance }));
}
  return (
    <main className="mx-auto max-w-md px-6 py-8">
      <Link to="/" className="underline">Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">New order</h1>

      {/* Print details */}
      <label className="mt-6 block font-semibold">
        Your document
        <input type="file" accept=".pdf,image/*" className={box}
          onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>

      <label className="mt-4 block font-semibold">
        Pages
        <input type="number" min="1" value={pages} className={box}
          onChange={(e) => setPages(e.target.value)} />
      </label>

      <label className="mt-4 block font-semibold">
        Copies
        <input type="number" min="1" value={copies} className={box}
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
        <textarea className={box} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>

      {/* Stationery */}
      <h2 className="mt-6 text-xl font-extrabold">Stationery</h2>
      {STATIONERY.map((item) => (
        <label key={item.id} className="mt-2 flex items-center justify-between">
          <span>{item.name} (₹{item.price})</span>
          <input type="number" min="0" value={cart[item.id] ?? 0}
            className="w-20 border-2 border-ink bg-white p-1"
            onChange={(e) => setCart({ ...cart, [item.id]: toNumber(e.target.value) })} />
        </label>
      ))}

      {/* Bill */}
      <section className="mt-6 border-2 border-dashed border-ink bg-white p-4">
        <p>Printing: ₹{printCost}</p>
        <p>Stationery: ₹{itemsCost}</p>
        <p className="text-2xl font-extrabold">Total: ₹{total}</p>
        <p>Pay now: ₹{advance}</p>
        <p>Pay at pickup: ₹{total - advance}</p>
      </section>

      <button disabled={!canOrder||orderID} onClick={placeOrder}
        className="mt-4 w-full border-2 border-ink bg-marker p-3 font-semibold disabled:opacity-40">
        Place order
      </button>

      {placed && <p className="mt-3">Test order only. Nothing was sent or paid.</p>}
    </main>
  );
}