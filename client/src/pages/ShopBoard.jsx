import { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import { getOrders, saveOrders } from "../data/orders.js";
import { addOrder } from "../data/orders.js";
import {api} from "../data/api.js";
// What the button says at each stage, and the stage that follows
const steps = {
  New: { button: "Start printing", next: "Printing" },
  Printing: { button: "Mark ready", next: "Ready" },
  Ready: { button: "Collect balance and hand over", next: "Collected" },
};

export default function ShopBoard() {
  // Load the orders when the page opens
  const [orders, setOrders] = useState([]);
  const load=()=>api("/orders").then(setOrders).catch(console.error);

  useEffect(()=>{
    load();
    const timer=setInterval(load,5000);
    return()=>clearInterval(timer);
  },[]);

  // Move one order to its next stage and save
  async function moveOn(order) {
    await api("/orders/" + order.id, "PATCH", { status: order.status });
    load();
  }
  async function openFile(id) {
    const tab=window.open();
    try{
      tab.location=(await api(`/orders/${id}/file`)).url;
    }
    catch(e){
      tab.close();
      alert(e.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <Link to="/" className="underline">Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Shop orders</h1>

      {/* One column for each stage */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {Object.keys(steps).map((status) => (
          <section key={status}>
            <h2 className="text-xl font-extrabold">{status}</h2>
            {/* Cards for orders at this stage */}
            {orders.filter((o) => o.status === status).map((o) => (
              <div key={o.id} className="mt-3 border-2 border-dashed border-ink bg-white p-4">
                <p className="font-extrabold">{o.id}</p>
                <p>{o.fileName}</p>
                <button onClick={() => openFile(o.id)} className="underline">Open file</button>
                <p>Copies:{o.copies}</p>
                <p>Colour Pages:{o.colour_pages||"none"}</p>
                <p>B&W pages:{o.bw_pages||"none"}</p>
                <p>{o.stationery}</p>
                <p>{o.note}</p>
                <p>Balance: ₹{o.balance}</p>
                <button onClick={() => moveOn(o)}
                  className="mt-2 w-full border-2 border-ink bg-marker p-2 font-semibold">
                  {steps[status].button}
                </button>
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}